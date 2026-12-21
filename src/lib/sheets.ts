// Acceso mínimo a Google Sheets con una cuenta de servicio.
// Hojas esperadas (con encabezados en la fila 1):
//   Clientes:      Fecha de alta | Nombre | WhatsApp | Correo | CP | Dirección o ubicación | Plan | ID cliente Stripe | ID suscripción | Estado | Par gratis usado
//   Recolecciones: Referencia | Nombre | WhatsApp | Plan | Sábado | Jueves de entrega | Pares | Ubicación confirmada | Estado | Link para agendar
import { JWT } from 'google-auth-library';

export const COL_CLIENTES = {
  fecha: 0, nombre: 1, whatsapp: 2, correo: 3, cp: 4, ubicacion: 5, plan: 6, cliente: 7, suscripcion: 8, estado: 9, parGratis: 10,
} as const;

export const COL_RECOLECCIONES = {
  ref: 0, nombre: 1, whatsapp: 2, plan: 3, sabado: 4, jueves: 5, pares: 6, ubicacion: 7, estado: 8, link: 9,
} as const;

type Env = { GOOGLE_SERVICE_ACCOUNT_EMAIL?: string; GOOGLE_PRIVATE_KEY?: string; GOOGLE_SHEET_ID?: string };

function cliente(env: Env) {
  if (!env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !env.GOOGLE_PRIVATE_KEY || !env.GOOGLE_SHEET_ID) {
    throw new Error('Faltan GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY o GOOGLE_SHEET_ID');
  }
  const auth = new JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${env.GOOGLE_SHEET_ID}/values`;

  async function llamar(url: string, init: RequestInit = {}) {
    const { token } = await auth.getAccessToken();
    const res = await fetch(url, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`Google Sheets respondió ${res.status}: ${await res.text()}`);
    return res.json();
  }

  return {
    /** Agrega filas al final de la hoja. */
    agregar(hoja: string, filas: (string | number)[][]) {
      const rango = encodeURIComponent(`${hoja}!A1`);
      return llamar(`${base}/${rango}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`, {
        method: 'POST',
        body: JSON.stringify({ values: filas }),
      });
    },
    /** Todas las filas, sin el encabezado. `fila` = número de fila real en la hoja. */
    async leer(hoja: string): Promise<{ fila: number; valores: string[] }[]> {
      const data = await llamar(`${base}/${encodeURIComponent(`${hoja}!A2:Z`)}`);
      return (data.values || []).map((valores: string[], i: number) => ({ fila: i + 2, valores }));
    },
    /** Reescribe una celda. `col` empieza en 0 (A). */
    escribir(hoja: string, fila: number, col: number, valor: string | number) {
      const letra = String.fromCharCode(65 + col);
      const rango = encodeURIComponent(`${hoja}!${letra}${fila}`);
      return llamar(`${base}/${rango}?valueInputOption=USER_ENTERED`, {
        method: 'PUT',
        body: JSON.stringify({ values: [[valor]] }),
      });
    },
  };
}

export const sheets = (env: Env) => cliente(env);
