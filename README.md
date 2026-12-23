# wa$h

Sitio de wa$h: lavado de tenis a domicilio por suscripción. Astro + Vercel, pagos con Stripe y registro en Google Sheets.

## Qué hace

| Página | Para qué |
| --- | --- |
| `/` | Landing: planes Suelto, Básico y Plus, validador de CP, cobertura, garantías y preguntas. |
| `/agendar` | Registro: plan, CP ("¡Sí tenemos cobertura!" o lista de espera), datos, sábado(s) y pago en Stripe. |
| `/gracias` | Confirmación con fechas de recolección y entrega. |
| `/programar?t=…` | Link personal para agendar o cambiar el sábado de cada mes. |

| API | Para qué |
| --- | --- |
| `/api/checkout` | Crea el pago en Stripe con plan, CP y sábados. |
| `/api/webhook` | Recibe los avisos de Stripe y escribe en Google Sheets. |
| `/api/programar` | Lee y guarda los sábados del link mensual. |
| `/api/espera` | Guarda la lista de espera. |

Reglas de agenda (en `src/lib/fechas.ts`): recolección en sábado, entrega el jueves siguiente, fecha límite para agendar o cambiar: jueves 11:59 pm (hora de Ciudad de México). No hay límite de cupo.

## 1. Stripe

1. En **Productos**, crea tres precios en MXN:
   - Suelto: $299, pago único (el cliente elige cuántos pares).
   - Básico: $399, recurrente mensual.
   - Plus: $599, recurrente mensual.
2. Copia el ID de cada precio (`price_…`).
3. En **Desarrolladores > Webhooks**, agrega el endpoint `https://TU-DOMINIO/api/webhook` con estos eventos:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copia el secreto de firma del webhook (`whsec_…`).
5. En **Configuración > Billing > Portal de clientes**, activa el portal (cancelar al final del periodo, cambiar tarjeta, ver facturas) y copia el link de inicio de sesión en `STRIPE_PORTAL_URL`.
6. En **Configuración > Billing > Recuperación de ingresos**, activa Smart Retries, los correos de pago fallido y la actualización automática de tarjetas.

Los pares extra y los materiales especiales se cobran con un link de pago desde el panel de Stripe.

## 2. Google Sheets

1. Crea una hoja de cálculo con estas pestañas y encabezados en la fila 1:
   - **Clientes**: Fecha de alta, Nombre, WhatsApp, Correo, CP, Dirección o ubicación, Plan, ID cliente Stripe, ID suscripción, Estado, Par gratis usado
   - **Recolecciones**: Referencia, Nombre, WhatsApp, Plan, Sábado, Jueves de entrega, Pares, Ubicación confirmada, Estado, Link para agendar
   - **Lista de espera**: Fecha, Nombre, WhatsApp, CP
2. En Google Cloud, crea una cuenta de servicio con la API de Google Sheets activada y descarga su llave JSON.
3. Comparte la hoja con el correo de la cuenta de servicio, como editor.
4. El ID de la hoja es la parte de la URL entre `/d/` y `/edit`.

## 3. Variables de entorno en Vercel

| Variable | Valor |
| --- | --- |
| `SITE_URL` | `https://tu-dominio.mx` (sin `/` al final) |
| `STRIPE_SECRET_KEY` | `sk_live_…` (o `sk_test_…` para pruebas) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` |
| `STRIPE_PRICE_SUELTO` | `price_…` |
| `STRIPE_PRICE_BASICO` | `price_…` |
| `STRIPE_PRICE_PLUS` | `price_…` |
| `STRIPE_PORTAL_URL` | Link de inicio de sesión del portal de clientes (`https://billing.stripe.com/p/login/…`) |
| `RESEND_API_KEY` | Clave de Resend (`re_…`) para el correo de bienvenida. Verifica el dominio en Resend antes. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` de la llave JSON |
| `GOOGLE_PRIVATE_KEY` | `private_key` de la llave JSON, completa |
| `GOOGLE_SHEET_ID` | ID de la hoja |
| `LINK_SECRET` | Una frase larga al azar. Firma los links mensuales; si la cambias, los links anteriores dejan de servir. |

Prueba primero con las llaves de prueba de Stripe y la tarjeta `4242 4242 4242 4242`.

## 4. Publicar

1. Sube esta carpeta a un repo de GitHub.
2. En Vercel: Add New Project, importa el repo (detecta Astro) y agrega las variables.
3. Conecta tu dominio en Settings > Domains y actualiza `SITE_URL` y el webhook de Stripe con ese dominio.

## Operación semanal (WhatsApp, a mano)

| Cuándo | Qué hacer |
| --- | --- |
| Al entrar un pago | Aparece en Clientes y en Recolecciones como "agendada". Manda la confirmación por WhatsApp con el link de la columna "Link para agendar" (sirve para cambiar de sábado). |
| Cada renovación | Stripe cobra y aparecen filas "por agendar" con su link. Mándalo por WhatsApp. |
| Viernes | Pide dirección o ubicación y acceso en caseta. Llena "Dirección o ubicación" y marca "Ubicación confirmada". Revisa ahí el par gratis por domicilio. |
| Sábado | Recoge, manda foto y cambia el estado a "recogida". |
| Jueves | Entrega, manda foto y cambia el estado a "entregada". |

## Editar

- Precios y textos: `src/data/config.ts` (los cobros reales viven en Stripe; mantenlos iguales).
- Cobertura: `src/data/cobertura.ts`.
- Reglas de fechas: `src/lib/fechas.ts`.

```bash
npm install
npm run dev
```
