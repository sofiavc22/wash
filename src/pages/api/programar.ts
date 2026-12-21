// Link mensual para agendar o reagendar recolecciones (hasta el jueves 11:59 pm antes del sábado).
import type { APIRoute } from 'astro';
import { planPorId } from '../../data/config';
import { abierto, entregaDe, sabadosDisponibles } from '../../lib/fechas';
import { env, json } from '../../lib/env';
import { sheets, COL_RECOLECCIONES as C } from '../../lib/sheets';
import { leerToken } from '../../lib/token';

export const prerender = false;

async function cargar(token: string) {
  const datos = leerToken(token, env.LINK_SECRET || '');
  if (!datos) return { error: 'Este link no es válido.' as const };
  const hoja = sheets(env);
  const filas = (await hoja.leer('Recolecciones')).filter((r) => r.valores[C.ref] === datos.ref);
  if (!filas.length) return { error: 'No encontramos estas recolecciones.' as const };
  const actuales = filas.map((f) => f.valores[C.sabado] || '').filter(Boolean);
  // Se puede cambiar mientras ningún sábado ya agendado haya cerrado.
  const editable = actuales.every((s) => abierto(s));
  return { datos, hoja, filas, actuales, editable };
}

export const GET: APIRoute = async ({ url }) => {
  const r = await cargar(url.searchParams.get('t') || '');
  if ('error' in r) return json({ error: r.error }, 404);
  const plan = planPorId(r.datos.plan);
  return json({
    plan: plan?.nombre || '',
    n: r.datos.n,
    nombre: r.filas[0].valores[C.nombre] || '',
    actuales: r.actuales,
    editable: r.editable,
    disponibles: sabadosDisponibles(6),
  });
};

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const r = await cargar(String(body.t || ''));
  if ('error' in r) return json({ error: r.error }, 404);
  if (!r.editable) return json({ error: 'Ya pasó la fecha límite (jueves 11:59 pm) para cambiar esta recolección.' }, 409);

  const sabados: string[] = Array.isArray(body.sabados) ? body.sabados.map(String).sort() : [];
  if (sabados.length !== r.datos.n || new Set(sabados).size !== sabados.length) {
    return json({ error: r.datos.n === 2 ? 'Elige dos sábados distintos.' : 'Elige tu sábado.' }, 400);
  }
  if (!sabados.every((s) => abierto(s))) {
    return json({ error: 'Uno de los sábados ya cerró. La fecha límite es el jueves a las 11:59 pm.' }, 400);
  }

  for (const [i, fila] of r.filas.slice(0, sabados.length).entries()) {
    await r.hoja.escribir('Recolecciones', fila.fila, C.sabado, sabados[i]);
    await r.hoja.escribir('Recolecciones', fila.fila, C.jueves, entregaDe(sabados[i]));
    await r.hoja.escribir('Recolecciones', fila.fila, C.estado, 'agendada');
  }
  return json({ ok: true, sabados, entregas: sabados.map(entregaDe) });
};
