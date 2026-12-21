// Lista de espera para códigos postales fuera de cobertura.
import type { APIRoute } from 'astro';
import { env, json } from '../../lib/env';
import { sheets } from '../../lib/sheets';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const nombre = String(body.nombre || '').trim().slice(0, 80);
  const whatsapp = String(body.whatsapp || '').replace(/\D/g, '');
  const cp = String(body.cp || '').replace(/\D/g, '').slice(0, 5);
  if (!nombre || whatsapp.length !== 10 || cp.length !== 5) return json({ error: 'Datos incompletos.' }, 400);
  const hoy = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
  await sheets(env).agregar('Lista de espera', [[hoy, nombre, whatsapp, cp]]);
  return json({ ok: true });
};
