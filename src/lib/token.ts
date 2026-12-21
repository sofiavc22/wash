// Link firmado para que un suscriptor agende las recolecciones de su mes.
// El token lleva la referencia del cobro (factura de Stripe) y no se puede alterar sin la clave LINK_SECRET.
import { createHmac, timingSafeEqual } from 'node:crypto';

export type DatosToken = {
  ref: string; // id de la factura (o de la sesión de pago del primer mes)
  plan: string;
  n: number; // recolecciones a agendar
};

const b64 = (s: string) => Buffer.from(s).toString('base64url');

function firma(cuerpo: string, secreto: string) {
  return createHmac('sha256', secreto).update(cuerpo).digest('base64url');
}

export function crearToken(datos: DatosToken, secreto: string): string {
  const cuerpo = b64(JSON.stringify(datos));
  return `${cuerpo}.${firma(cuerpo, secreto)}`;
}

export function leerToken(token: string, secreto: string): DatosToken | null {
  const [cuerpo, sig] = (token || '').split('.');
  if (!cuerpo || !sig) return null;
  const esperada = Buffer.from(firma(cuerpo, secreto));
  const recibida = Buffer.from(sig);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString());
    if (typeof datos.ref !== 'string' || typeof datos.n !== 'number') return null;
    return datos;
  } catch {
    return null;
  }
}
