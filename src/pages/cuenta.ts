// "Mi suscripción": manda al portal de clientes de Stripe, donde el cliente entra con su
// correo y un código para cancelar, cambiar su tarjeta o ver sus pagos.
import type { APIRoute } from 'astro';
import { env } from '../lib/env';

export const prerender = false;

export const GET: APIRoute = () => {
  const url = env.STRIPE_PORTAL_URL;
  if (!url || !/^https:\/\/billing\.stripe\.com\//.test(url)) {
    return new Response('El portal de clientes todavía no está configurado. Escríbenos a hola@washlimpiezamx.online.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return Response.redirect(url, 302);
};
