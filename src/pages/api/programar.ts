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
  // Sábados que ya cerraron: se quedan fijos y no se pueden cambiar.
  const fijos = actuales.filter((s) => !abierto(s));
  const pendientes = filas.some((f) => !f.valores[C.sabado]);
  // Se puede cambiar si nada ha cerrado, o si aún queda una recolección por agendar (Plus).
  const editable = fijos.length === 0 || pendientes;
  return { datos, hoja, filas, actuales, fijos, editable };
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
    fijos: r.fijos,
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
  if (!r.fijos.every((s) => sabados.includes(s))) {
    return json({ error: 'Esa recolección ya está confirmada y no se puede cambiar.' }, 400);
  }
  const nuevos = sabados.filter((s) => !r.fijos.includes(s));
  if (!nuevos.every((s) => abierto(s))) {
    return json({ error: 'Uno de los sábados ya cerró. La fecha límite es el jueves a las 11:59 pm.' }, 400);
  }

  // Las filas con un sábado fijo no se tocan; las demás reciben los sábados nuevos.
  const libres = r.filas.filter((f) => !r.fijos.includes(f.valores[C.sabado] || ''));
  for (const [i, fila] of libres.slice(0, nuevos.length).entries()) {
    await r.hoja.escribir('Recolecciones', fila.fila, C.sabado, nuevos[i]);
    await r.hoja.escribir('Recolecciones', fila.fila, C.jueves, entregaDe(nuevos[i]));
    await r.hoja.escribir('Recolecciones', fila.fila, C.estado, 'agendada');
  }
  return json({ ok: true, sabados, entregas: sabados.map(entregaDe) });
};
