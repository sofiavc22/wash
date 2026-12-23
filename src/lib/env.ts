// Variables de entorno del servidor (se configuran en Vercel > Settings > Environment Variables).
export const env = {
  SITE_URL: process.env.SITE_URL || import.meta.env.SITE_URL || 'http://localhost:4321',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || import.meta.env.STRIPE_WEBHOOK_SECRET,
  STRIPE_PRICE_SUELTO: process.env.STRIPE_PRICE_SUELTO || import.meta.env.STRIPE_PRICE_SUELTO,
  STRIPE_PRICE_BASICO: process.env.STRIPE_PRICE_BASICO || import.meta.env.STRIPE_PRICE_BASICO,
  STRIPE_PRICE_PLUS: process.env.STRIPE_PRICE_PLUS || import.meta.env.STRIPE_PRICE_PLUS,
  GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || import.meta.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY || import.meta.env.GOOGLE_PRIVATE_KEY,
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID || import.meta.env.GOOGLE_SHEET_ID,
  LINK_SECRET: process.env.LINK_SECRET || import.meta.env.LINK_SECRET,
  // Link de inicio de sesión del portal de clientes de Stripe (Billing > Portal de clientes).
  STRIPE_PORTAL_URL: process.env.STRIPE_PORTAL_URL || import.meta.env.STRIPE_PORTAL_URL,
  // Clave de Resend para el correo de bienvenida. Sin ella, no se manda correo.
  RESEND_API_KEY: process.env.RESEND_API_KEY || import.meta.env.RESEND_API_KEY,
};

export const precioStripe: Record<string, string | undefined> = {
  suelto: env.STRIPE_PRICE_SUELTO,
  basico: env.STRIPE_PRICE_BASICO,
  plus: env.STRIPE_PRICE_PLUS,
};

/** Plan de wa$h que corresponde a un precio de Stripe. */
export const planDePrecio = (priceId: string): string | undefined =>
  Object.entries(precioStripe).find(([, p]) => p && p === priceId)?.[0];

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
