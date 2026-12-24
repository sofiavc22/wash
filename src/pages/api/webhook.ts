// Recibe los avisos de Stripe y los anota en Google Sheets.
//  - checkout.session.completed: cliente nuevo + sus recolecciones agendadas.
//  - invoice.paid (renovación): recolecciones "por agendar" con el link para mandar por WhatsApp.
//  - checkout.session.async_payment_succeeded: igual, para pagos que se confirman después (OXXO).
//  - invoice.payment_failed: marca "pago pendiente".
//  - customer.subscription.updated / deleted: cambios de plan, cancelaciones programadas y cancelaciones.
import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { planPorId } from '../../data/config';
import { entregaDe } from '../../lib/fechas';
import { env, json, planDePrecio } from '../../lib/env';
import { sheets, COL_CLIENTES, COL_RECOLECCIONES } from '../../lib/sheets';
import { crearToken } from '../../lib/token';
import { correoBienvenida, enviarCorreo } from '../../lib/correo';

export const prerender = false;

const hoy = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);

function linkAgendar(ref: string, plan: string, n: number) {
  return `${env.SITE_URL}/programar?t=${crearToken({ ref, plan, n }, env.LINK_SECRET!)}`;
}

function textoPares(planId: string, primerMes: boolean, pares: string) {
  const plan = planPorId(planId);
  if (!plan || plan.id === 'suelto') return pares;
  const total = plan.pares + (primerMes ? 1 : 0);
  const gratis = primerMes ? ' (incluye 1 de regalo)' : '';
  return plan.recolecciones > 1 ? `${total} entre las ${plan.recolecciones} recolecciones${gratis}` : `${total}${gratis}`;
}

export const POST: APIRoute = async ({ request }) => {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET || !env.LINK_SECRET) {
    return json({ error: 'Faltan variables de entorno.' }, 500);
  }
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const firma = request.headers.get('stripe-signature') || '';
  const cuerpo = await request.text();

  let evento: Stripe.Event;
  try {
    evento = await stripe.webhooks.constructEventAsync(cuerpo, firma, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return json({ error: 'Firma inválida.' }, 400);
  }

  const hoja = sheets(env);

  /** Anota al cliente nuevo y sus recolecciones, solo cuando el pago ya entró. */
  async function registrar(sesionId: string) {
    // Se lee la sesión actual de Stripe (no la copia del aviso) para no usar datos viejos.
    const s = await stripe.checkout.sessions.retrieve(sesionId);
    if (s.payment_status !== 'paid' && s.payment_status !== 'no_payment_required') {
      return json({ ok: true, pendiente: s.payment_status });
    }
    const m = s.metadata || {};
    const plan = planPorId(m.plan || '');
    if (!plan) return json({ ok: true, ignorado: 'sin plan' });

    const sabados = (m.sabados || '').split(',').filter(Boolean);
    const total = Math.max(sabados.length, plan.recolecciones);
    const link = linkAgendar(s.id, plan.id, total);

    // Correo de bienvenida. Va antes de la hoja para que llegue aunque Google falle;
    // la llave de idempotencia evita que se mande dos veces si Stripe reenvía el aviso.
    if (sabados.length) {
      try {
        const correo = correoBienvenida({
          nombre: m.nombre || '',
          planId: plan.id,
          sabados,
          pares: Number(m.pares) || 1,
          linkAgendar: link,
          siteUrl: env.SITE_URL,
        });
        await enviarCorreo(env.RESEND_API_KEY, s.customer_details?.email || s.customer_email || '', correo, `bienvenida-${s.id}`);
      } catch (e) {
        console.error('No se pudo mandar el correo de bienvenida', s.id, e);
      }
    }

    // Stripe puede reenviar el aviso: si ya está anotado, no se duplica.
    const recolecciones = await hoja.leer('Recolecciones');
    if (recolecciones.some((r) => r.valores[COL_RECOLECCIONES.ref] === s.id)) return json({ ok: true, duplicado: true });

    const cliente = typeof s.customer === 'string' ? s.customer : s.customer?.id || '';
    const suscripcion = typeof s.subscription === 'string' ? s.subscription : s.subscription?.id || '';
    await hoja.agregar('Clientes', [[
      hoy(), m.nombre, m.whatsapp, s.customer_details?.email || s.customer_email || '', m.cp, '',
      plan.nombre, cliente, suscripcion, 'activo', plan.id === 'suelto' ? 'no aplica' : 'sí (primer mes)',
    ]]);

    const filas = sabados.map((sab) => [
      s.id, m.nombre, m.whatsapp, plan.nombre, sab, entregaDe(sab), textoPares(plan.id, true, m.pares || '1'), 'no', 'agendada', link,
    ]);
    // Plus con una sola fecha elegida: la segunda recolección queda por agendar con el mismo link.
    for (let i = sabados.length; i < total; i++) {
      filas.push([s.id, m.nombre, m.whatsapp, plan.nombre, '', '', textoPares(plan.id, true, m.pares || '1'), 'no', 'por agendar', link]);
    }
    await hoja.agregar('Recolecciones', filas);
    return json({ ok: true });
  }

  /** Busca al cliente por su suscripción y cambia su estado (y su plan, si se indica). */
  async function actualizarCliente(subId: string, estado: string, planNombre?: string) {
    const clientes = await hoja.leer('Clientes');
    const fila = clientes.find((c) => c.valores[COL_CLIENTES.suscripcion] === subId);
    // Si el cliente todavía no está anotado, se pide a Stripe que reintente más tarde.
    if (!fila) return false;
    if (fila.valores[COL_CLIENTES.estado] !== estado) {
      await hoja.escribir('Clientes', fila.fila, COL_CLIENTES.estado, estado);
    }
    if (planNombre && fila.valores[COL_CLIENTES.plan] !== planNombre) {
      await hoja.escribir('Clientes', fila.fila, COL_CLIENTES.plan, planNombre);
    }
    return true;
  }

  /** Estado del cliente según la suscripción actual en Stripe. */
  function estadoDe(sub: Stripe.Subscription) {
    if (sub.status === 'canceled' || sub.status === 'incomplete_expired') return 'cancelado';
    if (sub.status === 'past_due' || sub.status === 'unpaid' || sub.status === 'incomplete') return 'pago pendiente';
    if (sub.cancel_at_period_end || sub.cancel_at) return 'cancela al terminar el mes';
    return 'activo';
  }

  const subDe = (inv: any): string =>
    inv.parent?.subscription_details?.subscription || (typeof inv.subscription === 'string' ? inv.subscription : inv.subscription?.id) || '';

  if (evento.type === 'checkout.session.completed' || evento.type === 'checkout.session.async_payment_succeeded') {
    return registrar((evento.data.object as Stripe.Checkout.Session).id);
  }

  if (evento.type === 'invoice.paid') {
    const inv = evento.data.object as any;
    // Solo renovaciones; el primer cobro ya lo anota checkout.session.completed.
    if (inv.billing_reason !== 'subscription_cycle') {
      // Un pago que regulariza una suscripción con pago pendiente la regresa a activo.
      const subId = subDe(inv);
      if (subId) await actualizarCliente(subId, estadoDe(await stripe.subscriptions.retrieve(subId)));
      return json({ ok: true });
    }

    const subId = subDe(inv);
    let m: Record<string, string> = inv.parent?.subscription_details?.metadata || {};
    const sub = subId ? await stripe.subscriptions.retrieve(subId) : null;
    if (sub) m = { ...m, ...sub.metadata };
    // El plan vigente sale del precio actual de la suscripción (por si lo cambió en el portal).
    const planId = (sub && planDePrecio(sub.items.data[0]?.price.id || '')) || m.plan || '';
    const plan = planPorId(planId);
    if (!plan) return json({ ok: true, ignorado: 'sin plan' });

    const recolecciones = await hoja.leer('Recolecciones');
    if (recolecciones.some((r) => r.valores[COL_RECOLECCIONES.ref] === inv.id)) return json({ ok: true, duplicado: true });

    const link = linkAgendar(inv.id, plan.id, plan.recolecciones);
    const filas = Array.from({ length: plan.recolecciones }, () => [
      inv.id, m.nombre, m.whatsapp, plan.nombre, '', '', textoPares(plan.id, false, ''), 'no', 'por agendar', link,
    ]);
    await hoja.agregar('Recolecciones', filas);
    if (sub) await actualizarCliente(sub.id, estadoDe(sub), plan.nombre);
    return json({ ok: true });
  }

  if (evento.type === 'invoice.payment_failed') {
    const subId = subDe(evento.data.object);
    if (!subId) return json({ ok: true });
    const sub = await stripe.subscriptions.retrieve(subId);
    const ok = await actualizarCliente(sub.id, estadoDe(sub));
    return ok ? json({ ok: true }) : json({ error: 'Cliente aún no registrado' }, 409);
  }

  if (evento.type === 'customer.subscription.updated' || evento.type === 'customer.subscription.deleted') {
    // Se lee la suscripción actual para que un aviso viejo no sobrescriba un cambio más reciente.
    const sub = await stripe.subscriptions.retrieve((evento.data.object as Stripe.Subscription).id);
    const planId = planDePrecio(sub.items.data[0]?.price.id || '');
    const ok = await actualizarCliente(sub.id, estadoDe(sub), planPorId(planId || '')?.nombre);
    if (!ok && sub.status !== 'incomplete') return json({ error: 'Cliente aún no registrado' }, 409);
    return json({ ok: true });
  }

  return json({ ok: true });
};
