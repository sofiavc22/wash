// Recibe los avisos de Stripe y los anota en Google Sheets.
//  - checkout.session.completed: cliente nuevo + sus recolecciones agendadas.
//  - invoice.paid (renovación): recolecciones "por agendar" con el link para mandar por WhatsApp.
//  - customer.subscription.deleted: marca al cliente como cancelado.
import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { planPorId } from '../../data/config';
import { entregaDe } from '../../lib/fechas';
import { env, json } from '../../lib/env';
import { sheets, COL_CLIENTES, COL_RECOLECCIONES } from '../../lib/sheets';
import { crearToken } from '../../lib/token';

export const prerender = false;

const hoy = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);

function linkAgendar(ref: string, plan: string, n: number) {
  return `${env.SITE_URL}/programar?t=${crearToken({ ref, plan, n }, env.LINK_SECRET!)}`;
}

function textoPares(planId: string, primerMes: boolean, pares: string) {
  const plan = planPorId(planId);
  if (!plan || plan.id === 'suelto') return pares;
  const total = plan.pares + (primerMes ? 1 : 0);
  const gratis = primerMes ? ' (incluye 1 gratis)' : '';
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

  if (evento.type === 'checkout.session.completed') {
    const s = evento.data.object as Stripe.Checkout.Session;
    const m = s.metadata || {};
    const plan = planPorId(m.plan || '');
    if (!plan) return json({ ok: true, ignorado: 'sin plan' });

    // Stripe puede reenviar el aviso: si ya está anotado, no se duplica.
    const recolecciones = await hoja.leer('Recolecciones');
    if (recolecciones.some((r) => r.valores[COL_RECOLECCIONES.ref] === s.id)) return json({ ok: true, duplicado: true });

    const cliente = typeof s.customer === 'string' ? s.customer : s.customer?.id || '';
    const suscripcion = typeof s.subscription === 'string' ? s.subscription : s.subscription?.id || '';
    await hoja.agregar('Clientes', [[
      hoy(), m.nombre, m.whatsapp, s.customer_details?.email || s.customer_email || '', m.cp, '',
      plan.nombre, cliente, suscripcion, 'activo', plan.id === 'suelto' ? 'no aplica' : 'sí (primer mes)',
    ]]);

    const sabados = (m.sabados || '').split(',').filter(Boolean);
    const total = Math.max(sabados.length, plan.recolecciones);
    const link = linkAgendar(s.id, plan.id, total);
    const filas = sabados.map((sab) => [
      s.id, m.nombre, m.whatsapp, plan.nombre, sab, entregaDe(sab), textoPares(plan.id, true, m.pares || '1'), 'no', 'agendada', link,
    ]);
    // Plus con una sola fecha elegida: la segunda recolección queda por agendar con el mismo link.
    for (let i = sabados.length; i < total; i++) {
      filas.push([s.id, m.nombre, m.whatsapp, plan.nombre, '', '', textoPares(plan.id, true, m.pares || '1'), 'no', 'por agendar', link]);
    }
    await hoja.agregar('Recolecciones', filas);
  }

  if (evento.type === 'invoice.paid') {
    const inv = evento.data.object as any;
    // Solo renovaciones; el primer cobro ya lo anota checkout.session.completed.
    if (inv.billing_reason !== 'subscription_cycle') return json({ ok: true });

    const detalles = inv.parent?.subscription_details;
    const subId: string = detalles?.subscription || inv.subscription || '';
    let m: Record<string, string> = detalles?.metadata || {};
    if (!m.plan && subId) m = (await stripe.subscriptions.retrieve(subId)).metadata;
    const plan = planPorId(m.plan || '');
    if (!plan) return json({ ok: true, ignorado: 'sin plan' });

    const recolecciones = await hoja.leer('Recolecciones');
    if (recolecciones.some((r) => r.valores[COL_RECOLECCIONES.ref] === inv.id)) return json({ ok: true, duplicado: true });

    const link = linkAgendar(inv.id, plan.id, plan.recolecciones);
    const filas = Array.from({ length: plan.recolecciones }, () => [
      inv.id, m.nombre, m.whatsapp, plan.nombre, '', '', textoPares(plan.id, false, ''), 'no', 'por agendar', link,
    ]);
    await hoja.agregar('Recolecciones', filas);
  }

  if (evento.type === 'customer.subscription.deleted') {
    const sub = evento.data.object as Stripe.Subscription;
    const clientes = await hoja.leer('Clientes');
    const fila = clientes.find((c) => c.valores[COL_CLIENTES.suscripcion] === sub.id);
    if (fila) await hoja.escribir('Clientes', fila.fila, COL_CLIENTES.estado, 'cancelado');
  }

  return json({ ok: true });
};
