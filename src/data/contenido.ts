// Textos compartidos entre páginas: garantías y preguntas frecuentes.
import { negocio, mxn } from './config';

export const garantias = [
  {
    titulo: 'Re-lavado gratis',
    texto: `Si un par no quedó bien, avísanos en las ${negocio.relavadoHoras} horas siguientes a la entrega y lo volvemos a lavar.`,
  },
  {
    titulo: 'Cobertura de daños',
    texto: `Si dañamos un par, lo reparamos o te pagamos hasta ${mxn(negocio.topeDanos)} o su valor, lo que sea menor.`,
  },
  {
    titulo: 'Primer lavado garantizado',
    texto: 'Si tu primer lavado no te convence, te devolvemos tu dinero.',
  },
];

export const faqs = [
  {
    q: '¿Qué tenis y zapatos lavan?',
    a: 'Tenis y zapatos de uso diario en piel, gamuza, nobuk, malla y lona. También sandalias y zuecos tipo Birkenstock, mocasines, botas y botines, zapatos de vestir, alpargatas y tacones. Las botas y botines cuentan como 2 pares. No lavamos charol, piel exótica ni zapatos muy dañados o rotos.',
  },
  {
    q: '¿Lavan gamuza y nobuk?',
    a: 'Sí, y van incluidos en tu plan sin costo extra. Los lavamos a mano con productos especiales para cada material.',
  },
  {
    q: '¿Qué pasa si se daña un par?',
    a: `Fotografiamos cada par al recibirlo. Si el daño fue nuestro, lo reparamos o te pagamos hasta ${mxn(negocio.topeDanos)} o el valor del par, lo que sea menor. No cubre desgaste previo, arrugas, amarillamiento por edad, suelas que ya venían despegándose ni desteñido.`,
  },
  {
    q: '¿Y si no me gusta cómo quedaron?',
    a: `Avísanos dentro de las ${negocio.relavadoHoras} horas siguientes a la entrega y los volvemos a lavar sin costo. Si es tu primer lavado y no te convence, te devolvemos tu dinero.`,
  },
  {
    q: '¿Cómo funciona la recolección?',
    a: 'Recogemos los sábados durante todo el día. El viernes antes te escribimos por WhatsApp para que prepares tus pares y nos compartas tu dirección. El sábado pasamos por ellos en la caseta, en tu puerta o con quien esté en casa, como nos digas.',
  },
  {
    q: '¿Cuánto tardan?',
    a: 'Recogemos el sábado y te los regresamos el jueves siguiente en tu puerta o en la caseta.',
  },
  {
    q: '¿Cómo funciona el par de regalo?',
    a: 'Al suscribirte a Básico o Plus, tu primera recolección incluye un par extra sin costo. Es uno por domicilio.',
  },
  {
    q: '¿Cómo se cobra?',
    a: 'Con tarjeta en Stripe. Pagas tu primer mes al registrarte y después se cobra cada mes en la misma fecha. Los pares que no uses se guardan un mes. El plan Suelto se paga por par al agendar.',
  },
  {
    q: '¿Cómo cancelo?',
    a: 'Entra a «Mi suscripción», al pie de la página, con el correo con el que pagaste. Ahí cancelas cuando quieras o cambias tu tarjeta. Tu plan sigue activo hasta que termina el mes que ya pagaste, y terminamos los lavados que tengamos pendientes.',
  },
  {
    q: '¿Dónde recogen?',
    a: 'En Atizapán de Zaragoza, Cuautitlán Izcalli y Coacalco. Revisa tu código postal para confirmar.',
  },
  {
    q: '¿Tengo que estar en casa?',
    a: 'No. Puedes dejar tus tenis en tu puerta o en la caseta, o encargárselos a alguien de casa. El jueves te los regresamos en el mismo lugar y te avisamos con foto por WhatsApp en los dos momentos.',
  },
];
