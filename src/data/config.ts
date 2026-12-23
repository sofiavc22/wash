// Datos del negocio. Cambia aquí precios, garantías y textos.
// Los precios que se COBRAN viven en Stripe (variables STRIPE_PRICE_*); mantenlos iguales a estos.

export const negocio = {
  nombre: 'wa$h',
  correo: 'hola@washlimpiezamx.online',
  relavadoHoras: 48,
  topeDanos: 3500, // MXN por par
};

export type PlanId = 'suelto' | 'basico' | 'plus';

export type Plan = {
  id: PlanId;
  nombre: string;
  precio: number; // MXN
  periodo: 'par' | 'mes';
  pares: number; // pares al mes (Suelto: por recolección, el cliente elige cuántos)
  recolecciones: number; // al mes
  extra?: number; // precio del par extra
  nota: string;
  destacado?: boolean;
};

export const planes: Plan[] = [
  {
    id: 'suelto',
    nombre: 'Suelto',
    precio: 299,
    periodo: 'par',
    pares: 1,
    recolecciones: 1,
    nota: 'Sin membresía. Pagas por par cuando lo necesites.',
  },
  {
    id: 'basico',
    nombre: 'Básico',
    precio: 399,
    periodo: 'mes',
    pares: 3,
    recolecciones: 1,
    extra: 133,
    nota: '3 pares al mes en una recolección. Sale en $133 por par.',
  },
  {
    id: 'plus',
    nombre: 'Plus',
    precio: 599,
    periodo: 'mes',
    pares: 5,
    recolecciones: 2,
    extra: 120,
    nota: '5 pares al mes en dos recolecciones. Sale en $120 por par.',
    destacado: true,
  },
];

export const planPorId = (id: string) => planes.find((p) => p.id === id);

export const mxn = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
