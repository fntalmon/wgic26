# Newsletter WGIC26 — estado y propuesta de entrega

Revisión de código y configuración local: 4 de noviembre de 2026.
Este documento no acredita el estado de producción, el número de contactos ni la titularidad o facturación de las cuentas. No se consultó la base real, no se enviaron correos y no se hicieron transferencias ni bajas.

Federico confirmó que actualmente paga el dominio, Zoho y Vercel. Quiere terminar su mantenimiento tras el congreso y dejar la gestión de la newsletter preparada para la organización. Se evaluará el alojamiento gratuito, sin dar por confirmada su elegibilidad ni suponer que un cambio de plan transfiere la responsabilidad de la cuenta.

## Qué existe actualmente

El sistema de la web capta suscriptores, guarda sus datos y envía avisos de alta y reportes. No se encontró un gestor de campañas de newsletter con editor, listas administrables y bajas automáticas.

El formulario, el popup y los accesos públicos a suscripción fueron retirados durante el cierre del congreso. Sus componentes y el backend permanecen en el repositorio. Retirar el formulario no desactiva por sí mismo la API ni los procesos programados.

| Función | Implementación | Situación observada |
| --- | --- | --- |
| Recepción de altas | `src/app/api/newsletter/route.ts` | Recibe nombre, apellido, empresa, país y correo. Intenta guardar el alta y enviar notificación/confirmación. Puede responder éxito aunque falle la persistencia o el correo; el historial debe comprobarse antes de darlo por completo. |
| Base de contactos | `src/lib/newsletter-metrics.ts` | Redis, usando `UPSTASH_REDIS_REST_*` o `KV_REST_API_*`. En el `.env` local están configuradas las variables `KV_REST_API_*`. No se verificó la base de producción. |
| Datos almacenados | Claves `newsletter:subscriber:*` | Correo, teléfono si existe, nombre, apellido, empresa, país y fecha de alta. Los registros recuperados de correos antiguos pueden carecer de algunos campos. |
| Exportación | `src/app/api/newsletter/subscribers/route.ts` | XLSX y JSON con los campos disponibles; CSV y vista HTML con correo, teléfono y fecha. Todos los formatos requieren `NEWSLETTER_EXPORT_SECRET` en la cabecera de autorización. |
| Avisos por correo | `src/app/api/newsletter/route.ts` | Admite Gmail, Zoho o SMTP. La configuración local contiene Zoho y `NEWSLETTER_RECIPIENT_EMAIL`; no se comprobaron los destinatarios de producción. |
| Estadísticas | `src/app/api/newsletter/stats/route.ts` | Totales y series diarias/semanales en Redis. Son estadísticas de altas, no de apertura o clics de campañas. |
| Reconstrucción histórica | `src/app/api/newsletter/backfill/route.ts` | Lee correos de altas/confirmaciones desde un buzón IMAP y puede escribir registros en Redis. No se ejecutó. |
| Automatizaciones | `vercel.json` | Dos tareas semanales: reporte de newsletter y reporte de registros. Son reportes internos, no envíos de la newsletter a la lista completa. Su actividad real debe verificarse en el alojamiento. |

## Puntos concretos que debe conocer quien recibe la gestión

- La ruta de exportación de contactos se protegió con una clave exclusiva, `NEWSLETTER_EXPORT_SECRET`. Debe configurarse en el alojamiento y publicarse el cambio para que la protección esté activa en producción. Las claves en la URL no dan acceso. Ver [instrucciones de exportación](NEWSLETTER-EXPORT.md).
- La confirmación de alta es un correo informativo: no se encontró un flujo de verificación mediante enlace ni doble confirmación.
- El correo de confirmación indica que la baja se solicita respondiendo o contactando al destinatario configurado. No se encontró un mecanismo automático de baja ni un campo de estado de suscripción en estos registros.
- Los registros revisados no guardan versión del texto de consentimiento ni evidencia detallada de su aceptación. El formulario tenía texto de privacidad y consentimiento; eso no permite afirmar qué evidencia conserva cada alta histórica. La organización debe recibir la información disponible y decidir el uso de la lista.
- El endpoint de alta puede confirmar éxito aun cuando falle el guardado. Conviene contrastar Redis con las notificaciones del buzón antes de cerrar la entrega. No se deben reconstruir altas o importar contactos sin revisar origen y duplicados.

## Propuesta para que la gestión deje de depender de Federico

1. La organización designa una persona responsable y una cuenta institucional para la newsletter. Primero debe confirmarse si WGIN ya utiliza una plataforma y un formulario propios.
2. Se prepara una exportación completa, con los campos disponibles y la información de origen/consentimiento existente, y se entrega por un canal privado al responsable designado. La exportación no debe quedar en Git, en `public/` ni en un enlace abierto.
3. El responsable recibe y comprueba los datos, el acceso al buzón que corresponda y las instrucciones para gestionar altas, campañas y bajas en su plataforma.
4. Cuando exista una URL oficial de suscripción, la web archivada puede enlazar a ese formulario institucional. Así la captación futura no requiere mantener un formulario propio del congreso.
5. La organización recibe las cuentas o recursos que necesite conservar de la web: alojamiento, dominio/DNS, base de datos, correo y repositorio. Se deben identificar titular y pagador de cada servicio, que pueden ser diferentes.
6. Tras validar la entrega, se acuerda qué automatizaciones continúan y quién las recibe. Las tareas antiguas de Vercel no deben quedar ejecutándose inadvertidamente bajo cuentas personales.
7. Se fija una fecha de fin de mantenimiento y de financiación por parte de Federico. Después de la recepción, se retiran sus accesos y se rotan o sustituyen las credenciales correspondientes por canales seguros.
8. Se comprueba la facturación de cada servicio. Transferir un proyecto no equivale por sí solo a cancelar el plan de origen ni todas sus integraciones.

Si la organización no facilita una plataforma o cuenta receptora, la alternativa de entrega es conservar un respaldo privado y documentar la captación como cerrada hasta que ellos asuman la gestión. La continuidad del servicio necesita un responsable y una cuenta receptora.

## Inventario de titularidad y gastos por completar

| Recurso | Información pendiente | Responsable receptor |
| --- | --- | --- |
| Alojamiento/Vercel | Federico confirma que lo paga. Faltan equipo propietario, plan y consumo real; comprobar elegibilidad antes de bajar a Hobby | Por designar |
| Dominio y DNS | Federico confirma que lo paga. Faltan registrador, titular y fecha de renovación; entregar administración y renovar con el pago de la organización | Por designar |
| Redis/KV | Base usada en producción, propietario, facturación e integración con alojamiento | Por designar |
| Correo/Zoho | Federico confirma que lo paga. Faltan administración receptora, facturación, buzones que deben conservarse y destinatarios de avisos/reportes | Por designar |
| GitHub | Propietario del repositorio que deba conservar la organización y permisos de despliegue | Por designar |
| Plataforma de campañas de WGIN | Servicio existente, administrador y URL oficial del formulario | Por confirmar |

## Qué recibiría la organización

- Copia privada de los contactos y descripción de sus campos y limitaciones.
- Accesos institucionales a los recursos que necesite conservar, sin compartir cuentas personales.
- Plataforma/formulario de newsletter bajo su administración, si ya existe o lo contratan.
- Relación de automatizaciones, destinatarios y configuración necesaria, sin secretos dentro de este documento.
- Confirmación de recepción, responsable nombrado y fecha de fin del servicio de Federico.

Este documento prepara la entrega; no significa que esas transferencias o cancelaciones ya estén hechas.

## Decisión de salida con los tres servicios confirmados

- **Dominio:** conservarlo si la web y las direcciones institucionales siguen en uso, y pasar su administración y renovación a la organización. No dejarlo vencer como forma de cancelar el gasto: web y correo comparten esa dependencia. El procedimiento concreto depende del registrador todavía no identificado.
- **Zoho:** entregar la administración a una persona de la organización y revisar por separado el medio de pago. Antes de cualquier cancelación, comprobar los buzones que necesitan conservarse y completar la entrega de sus datos. Zoho Mail permite reasignar el superadministrador a un administrador existente; cambiar el rol no acredita por sí solo el cambio de facturación.
- **Vercel:** pasar el proyecto a una cuenta o equipo de la organización. Si después se plantea Hobby, verificar uso permitido y consumo. Hobby está restringido a uso personal/no comercial; no se presupone elegibilidad por haber terminado la venta de entradas o por tener pocas visitas. Las tareas actuales son semanales; su frecuencia no es por sí sola razón para exigir Pro. Quedar como propietario de una cuenta gratuita seguiría dejando la gestión a cargo de Federico.
- **Newsletter:** la base Redis/KV debe respaldarse y entregarse por separado. Dejar el formulario futuro y el envío de campañas en la plataforma institucional que indiquen los responsables. Zoho Mail, la base de suscriptores y la plataforma de campañas son piezas distintas.

Referencias verificadas: [plan Hobby de Vercel](https://vercel.com/docs/plans/hobby), [límites de cron de Vercel](https://vercel.com/docs/cron-jobs/usage-and-pricing), [cambio de superadministrador en Zoho Mail](https://help.zoho.com/portal/en/kb/mail/adminconsole/articles/how-do-i-change-the-super-administrator).

Referencia oficial para la eventual transferencia del alojamiento: [Transferir un proyecto de Vercel](https://vercel.com/docs/projects/transferring-projects). La documentación distingue los recursos que se transfieren de las integraciones que necesitan revisión separada. Debe comprobarse la facturación de la cuenta de origen después del traspaso.
