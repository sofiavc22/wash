// Correo de bienvenida que se manda cuando Stripe confirma el pago.
// Se envía con Resend (https://resend.com) desde hola@washlimpiezamx.online.
import { negocio, planPorId } from '../data/config';
import { entregaDe } from './fechas';

const AZUL = '#0036f2';
const TEXTO = '#2b2b2b';
const SUAVE = '#5e5e5e';
const FONDO = '#f9f9f9';
const NYLON = '#131610';

const fmt = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtCorta = new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const fecha = (iso: string) => new Date(`${iso}T12:00:00Z`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "viernes 1 de enero" */
const larga = (iso: string) => fmt.format(fecha(iso)).replace(',', '');
/** "Sáb 2 ene" */
const corta = (iso: string) => cap(fmtCorta.format(fecha(iso)).replace(/\./g, '').replace(',', '').replace(/ de /g, ' '));
const diaAntes = (iso: string) => new Date(fecha(iso).getTime() - 864e5).toISOString().slice(0, 10);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type DatosBienvenida = {
  nombre: string;
  planId: string;
  sabados: string[];
  pares: number;
  linkAgendar: string;
  siteUrl: string;
};

export function correoBienvenida(d: DatosBienvenida) {
  const plan = planPorId(d.planId)!;
  const mensual = plan.periodo === 'mes';
  const nombre = esc((d.nombre || '').trim().split(/\s+/)[0] || 'hola');
  const sabados = [...d.sabados].sort();
  const primero = sabados[0];
  const totalRecolecciones = Math.max(sabados.length, plan.recolecciones);
  const pendientes = totalRecolecciones - sabados.length;
  const paresMes = mensual ? (plan.pares ?? 0) + 1 : d.pares;

  const asunto = `¡Listo, ${(d.nombre || '').trim().split(/\s+/)[0] || ''}! Tu ${mensual ? 'primer lavado' : 'lavado'} con wa$h ya está agendado`.replace('¡Listo, !', '¡Listo!');

  const intro = mensual
    ? `Tu plan ${plan.nombre} está activo. Este primer mes puedes mandar ${paresMes} pares (incluye 1 de regalo)${totalRecolecciones > 1 ? ' y repartirlos en tus dos recolecciones como quieras' : ''}.`
    : `Tu lavado está confirmado: ${paresMes} ${paresMes === 1 ? 'par' : 'pares'} lavados a mano.`;

  const tarjeta = (titulo: string, valor: string, nota: string) => `
    <td valign="top" style="padding:3px;">
      <div style="background:${FONDO};border-radius:10px;padding:10px 10px;">
        <div style="font-size:11px;color:${SUAVE};white-space:nowrap;">${titulo}</div>
        <div style="font-size:15px;font-weight:700;line-height:1.3;color:${TEXTO};white-space:nowrap;">${valor}</div>
        <div style="font-size:11px;line-height:1.4;color:${SUAVE};">${nota}</div>
      </div>
    </td>`;

  const tarjetas: string[] = sabados.map((s, i) =>
    tarjeta(totalRecolecciones > 1 ? `${i + 1}ª recolección` : 'Recolección', corta(s), `Entrega ${corta(entregaDe(s)).toLowerCase()}`),
  );
  for (let i = 0; i < pendientes; i++) tarjetas.push(tarjeta(`${sabados.length + i + 1}ª recolección`, 'Por agendar', 'Cuando tú quieras'));
  tarjetas.push(
    tarjeta(mensual ? 'Este mes' : 'Tu lavado', `${paresMes} ${paresMes === 1 ? 'par' : 'pares'}`, mensual ? `${plan.pares} + 1 de regalo` : plan.nombre),
  );

  const boton = (texto: string, url: string) => `
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 24px;">
      <tr><td style="background:${AZUL};border-radius:999px;">
        <a href="${url}" style="display:inline-block;padding:13px 24px;font-size:13px;font-weight:700;letter-spacing:1px;color:#ffffff;text-decoration:none;">${texto}</a>
      </td></tr>
    </table>`;

  const paso = (n: string, titulo: string, texto: string) => `
    <tr>
      <td valign="top" style="width:34px;padding:0 0 14px;font-size:13px;font-weight:700;color:${AZUL};">${n}</td>
      <td valign="top" style="padding:0 0 14px;font-size:14px;line-height:1.55;color:${TEXTO};">
        <strong>${titulo}.</strong> <span style="color:${SUAVE};">${texto}</span>
      </td>
    </tr>`;

  const pasos = [
    paso('01', cap(larga(diaAntes(primero))), 'Te escribimos por WhatsApp para que prepares tus pares y nos compartas tu dirección.'),
    paso(
      '02',
      cap(larga(primero)),
      'Pasamos por tus pares en la caseta, en tu puerta o con quien esté en casa, como nos digas, y listo, sin que tengas que esperarnos.',
    ),
    paso('03', cap(larga(entregaDe(primero))), 'Te los regresamos como nuevos en el mismo lugar y te avisamos con foto.'),
  ].join('');

  const enlace = (texto: string, url: string) => `<a href="${url}" style="color:${AZUL};">${texto}</a>`;
  const cuenta = `${d.siteUrl}/cuenta`;

  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(asunto)}</title></head>
<body style="margin:0;padding:0;background:${FONDO};font-family:Manrope,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">${esc(intro)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${FONDO};padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;">
        ${mensual ? `<tr><td style="background:${NYLON};padding:11px 16px;text-align:center;font-size:12px;letter-spacing:1.5px;color:#ffffff;">🎁 TU PRIMER MES TRAE UN PAR DE REGALO</td></tr>` : ''}
        <tr><td align="center" style="padding:28px 24px 8px;">
          <img src="${d.siteUrl}/logo-correo.png" width="150" alt="wa$h" style="display:block;border:0;width:150px;height:auto;">
        </td></tr>
        <tr><td style="padding:8px 22px 28px;">
          <h1 style="margin:8px 0 6px;font-size:24px;line-height:1.25;color:${TEXTO};">¡Gracias, ${nombre}! Ya eres parte de wa$h.</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${SUAVE};">${esc(intro)}</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;table-layout:fixed;"><tr>${tarjetas.join('')}</tr></table>
          ${pendientes > 0 ? boton('AGENDAR MI SEGUNDA RECOLECCIÓN', d.linkAgendar) : ''}
          <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:${TEXTO};">Próximos pasos</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">${pasos}</table>
          <div style="border-top:1px solid #ececec;padding-top:16px;font-size:13px;line-height:1.7;color:${SUAVE};">
            <div>¿Necesitas cambiar tu fecha? Hazlo hasta el jueves anterior a las 11:59 pm en ${enlace('Cambiar mi fecha', d.linkAgendar)}.</div>
            ${mensual ? `<div>Para cancelar o cambiar tu tarjeta entra a ${enlace('Mi suscripción', cuenta)}.</div>` : ''}
            <div>¿Dudas? Responde este correo o escríbenos a ${enlace(negocio.correo, `mailto:${negocio.correo}`)}.</div>
          </div>
        </td></tr>
        <tr><td style="background:${FONDO};padding:14px 16px;text-align:center;font-size:12px;color:${SUAVE};">
          wa$h · Lavado de tenis y zapatos a domicilio en Atizapán, Cuautitlán Izcalli y Coacalco
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const lineasFechas = sabados.map(
    (s, i) => `${totalRecolecciones > 1 ? `Recolección ${i + 1}` : 'Recolección'}: ${larga(s)} (entrega ${larga(entregaDe(s))})`,
  );
  if (pendientes > 0) lineasFechas.push(`Recolección ${sabados.length + 1}: por agendar → ${d.linkAgendar}`);

  const texto = [
    `¡Gracias, ${(d.nombre || '').trim().split(/\s+/)[0] || ''}! Ya eres parte de wa$h.`,
    '',
    intro,
    '',
    ...lineasFechas,
    '',
    'Próximos pasos',
    `01 · ${cap(larga(diaAntes(primero)))}: te escribimos por WhatsApp para que prepares tus pares y nos compartas tu dirección.`,
    `02 · ${cap(larga(primero))}: pasamos por tus pares en la caseta, en tu puerta o con quien esté en casa, como nos digas.`,
    `03 · ${cap(larga(entregaDe(primero)))}: te los regresamos como nuevos en el mismo lugar y te avisamos con foto.`,
    '',
    `Cambiar mi fecha (hasta el jueves anterior a las 11:59 pm): ${d.linkAgendar}`,
    ...(mensual ? [`Mi suscripción: ${cuenta}`] : []),
    `¿Dudas? Responde este correo o escríbenos a ${negocio.correo}.`,
  ].join('\n');

  return { asunto, html, texto };
}

/**
 * Manda el correo con Resend. Si no hay RESEND_API_KEY, no hace nada.
 * La llave de idempotencia evita correos repetidos si Stripe reenvía el aviso.
 */
export async function enviarCorreo(
  apiKey: string | undefined,
  para: string,
  correo: { asunto: string; html: string; texto: string },
  llave: string,
) {
  if (!apiKey || !para) return { enviado: false, motivo: 'sin configurar' };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': llave,
    },
    body: JSON.stringify({
      from: `wa$h <${negocio.correo}>`,
      to: [para],
      reply_to: negocio.correo,
      subject: correo.asunto,
      html: correo.html,
      text: correo.texto,
    }),
  });
  if (!res.ok) throw new Error(`Resend respondió ${res.status}: ${await res.text()}`);
  return { enviado: true };
}
