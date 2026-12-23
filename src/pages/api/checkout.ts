// Crea la sesión de pago en Stripe con el plan, el CP y los sábados elegidos.
import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { createHash } from 'node:crypto';
import { cpsCubiertos } from '../../data/cobertura';
import { planPorId } from '../../data/config';
import { abierto, fechaLarga } from '../../lib/fechas';
import { env, json, precioStripe } from '../../lib/env';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Datos inválidos.' }, 400);
  }

  const plan = planPorId(String(body.plan || ''));
  const cp = String(body.cp || '').trim();
  const nombre = String(body.nombre || '').trim().slice(0, 80);
  const whatsapp = String(body.whatsapp || '').replace(/\D/g, '');
  const correo = String(body.correo || '').trim();
  const sabados: string[] = Array.isArray(body.sabados) ? body.sabados.map(String) : [];
  const pares = plan?.id === 'suelto' ? Math.min(Math.max(parseInt(body.pares, 10) || 1, 1), 10) : 1;

  if (!plan) return json({ error: 'Elige un plan.' }, 400);
  if (!cpsCubiertos.includes(cp)) return json({ error: 'Todavía no tenemos cobertura en ese código postal.' }, 400);
  if (!nombre) return json({ error: 'Escribe tu nombre.' }, 400);
  if (whatsapp.length !== 10) return json({ error: 'Tu WhatsApp debe tener 10 dígitos.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return json({ error: 'Revisa tu correo.' }, 400);
  // En Plus se puede agendar una recolección ahora y dejar la segunda para después.
  if (sabados.length < 1 || sabados.length > plan.recolecciones || new Set(sabados).size !== sabados.length) {
    return json({ error: plan.recolecciones === 2 ? 'Elige uno o dos sábados distintos.' : 'Elige tu sábado.' }, 400);
  }
  if (!sabados.every((s) => abierto(s))) {
    return json({ error: 'Uno de los sábados ya cerró. La fecha límite es el jueves a las 11:59 pm.' }, 400);
  }

  const price = precioStripe[plan.id];
  if (!env.STRIPE_SECRET_KEY || !price) return json({ error: 'El pago no está configurado todavía.' }, 500);

  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  sabados.sort();
  const metadata = { plan: plan.id, cp, nombre, whatsapp, sabados: sabados.join(','), pares: String(pares) };
  const esSuscripcion = plan.periodo === 'mes';

  // Si el cliente toca dos veces "Pagar" (o se reintenta la petición) con los mismos datos,
  // Stripe devuelve la misma sesión en vez de crear otra.
  const intento = String(body.intento || '').slice(0, 64);
  const llave = intento
    ? createHash('sha256').update(JSON.stringify([intento, plan.id, price, pares, correo, metadata])).digest('hex')
    : undefined;

  // Textos que se ven en la página de pago de Stripe.
  const fechas = sabados.map((sab, i) =>
    plan.recolecciones > 1 ? `${i + 1}ª recolección: ${fechaLarga(sab)}` : `Recolección: ${fechaLarga(sab)}`,
  );
  if (esSuscripcion && sabados.length < plan.recolecciones) fechas.push('2ª recolección: la agendas después');
  const textoSubmit = esSuscripcion
    ? `🎁 Tu primer mes incluye un par de regalo: ${(plan.pares ?? 0) + 1} pares en total. ${fechas.join('. ')}.`
    : `${pares} ${pares === 1 ? 'par' : 'pares'} lavados a mano. ${fechas.join('. ')}.`;
  const textoDespues = esSuscripcion
    ? 'Cancela cuando quieras desde «Mi suscripción» en washlimpiezamx.online. En tu estado de cuenta aparecerá como WASH TENIS.'
    : 'En tu estado de cuenta verás la palabra WASH en este cargo.';

  const session = await stripe.checkout.sessions.create({
    mode: esSuscripcion ? 'subscription' : 'payment',
    line_items: [{ price, quantity: pares }],
    customer_email: correo,
    locale: 'es-419',
    // Apariencia de wa$h solo para estos pagos (no cambia la cuenta de Stripe).
    branding_settings: {
      display_name: 'wa$h',
      logo: { type: 'url', url: `${env.SITE_URL}/logo-correo.png` },
      icon: { type: 'url', url: `${env.SITE_URL}/icono-pago.png` },
      background_color: '#f9f9f9',
      button_color: '#0036f2',
      font_family: 'inter',
      border_style: 'rounded',
    },
    custom_text: {
      submit: { message: textoSubmit },
      after_submit: { message: textoDespues },
    },
    metadata,
    ...(esSuscripcion
      ? { subscription_data: { metadata } }
      : {
          customer_creation: 'always' as const,
          // Para que el cliente reconozca el cargo en su estado de cuenta.
          payment_intent_data: { statement_descriptor_suffix: 'WASH', metadata },
        }),
    success_url: `${env.SITE_URL}/gracias?plan=${plan.id}&s=${sabados.join(',')}`,
    cancel_url: `${env.SITE_URL}/agendar?plan=${plan.id}`,
  }, llave ? { idempotencyKey: `checkout-${llave}` } : undefined);

  return json({ url: session.url });
};
