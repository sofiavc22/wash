// Reglas de agenda de wa$h (hora de Ciudad de México, UTC-6, sin horario de verano).
// - Recolección: sábados, todo el día.
// - Entrega: el jueves siguiente (sábado + 5 días).
// - Fecha límite para agendar o reagendar un sábado: el jueves anterior a las 11:59 pm.

const OFFSET_MS = -6 * 60 * 60 * 1000; // UTC-6
const DIA_MS = 24 * 60 * 60 * 1000;

/** Fecha 'YYYY-MM-DD' del día actual en Ciudad de México. */
function hoyCdmx(ahora: Date): string {
  return new Date(ahora.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

function sumarDias(iso: string, dias: number): string {
  return new Date(Date.parse(iso + 'T00:00:00Z') + dias * DIA_MS).toISOString().slice(0, 10);
}

/** Momento exacto (UTC) en que se cierra la agenda de ese sábado: jueves 23:59:59 hora CDMX. */
export function cierreDe(sabado: string): Date {
  // Viernes 00:00 CDMX = viernes 06:00 UTC; el cierre es un segundo antes.
  const viernes = sumarDias(sabado, -1);
  return new Date(Date.parse(viernes + 'T06:00:00Z') - 1000);
}

export function entregaDe(sabado: string): string {
  return sumarDias(sabado, 5);
}

export function esSabado(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && new Date(iso + 'T12:00:00Z').getUTCDay() === 6;
}

/**
 * Sábados sin recolección (vacaciones, días festivos). No se muestran ni se
 * pueden agendar; al cliente no se le explica el motivo. Formato 'AAAA-MM-DD'.
 */
export const SABADOS_SIN_RECOLECCION: string[] = ['2026-12-26'];

/** ¿Todavía se puede agendar (o reagendar) ese sábado? */
export function abierto(sabado: string, ahora = new Date()): boolean {
  return (
    esSabado(sabado) &&
    !SABADOS_SIN_RECOLECCION.includes(sabado) &&
    ahora.getTime() <= cierreDe(sabado).getTime()
  );
}

/** Próximos `n` sábados que todavía se pueden agendar. */
export function sabadosDisponibles(n = 6, ahora = new Date()): string[] {
  const hoy = hoyCdmx(ahora);
  const dow = new Date(hoy + 'T12:00:00Z').getUTCDay();
  let s = sumarDias(hoy, (6 - dow + 7) % 7);
  const out: string[] = [];
  while (out.length < n) {
    if (abierto(s, ahora)) out.push(s);
    s = sumarDias(s, 7);
  }
  return out;
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** 'sábado 9 de enero' */
export function fechaLarga(iso: string): string {
  const d = new Date(iso + 'T12:00:00Z');
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}
