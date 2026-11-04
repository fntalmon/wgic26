# Exportar suscriptores de WGIC26

El endpoint lee los registros existentes de Redis/KV y genera la descarga en memoria. No cambia las altas ni envía correos. Los contactos no se guardan en el repositorio ni en `public/`.

## Configuración

1. Configurar una clave aleatoria y exclusiva en `NEWSLETTER_EXPORT_SECRET` dentro del alojamiento, en el entorno correspondiente. Para uso local, configurarla en `.env`.
2. Mantener la conexión de Redis/KV existente: `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`, o sus alternativas `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. Publicar una nueva versión para que el código y la configuración estén activos. Esta implementación no se despliega automáticamente desde la sesión de trabajo.

La clave es obligatoria. Sin ella la ruta devuelve 503 y no consulta contactos. Una petición sin credenciales válidas devuelve 401. La clave debe enviarse en una cabecera; no se aceptan claves en la URL ni se reutilizan los secretos de cron o del correo.

## Descargar desde el navegador

Abrir **`/admin/newsletter`** en el dominio de la web (o `http://localhost:3107/admin/newsletter` si se está usando ese puerto local), introducir la clave de acceso y pulsar **Descargar Excel**. La pantalla está traducida a los cinco idiomas de la web, no se añade a los menús públicos y solicita a buscadores que no la indexen.

El campo oculta la clave, se vacía al enviar y no guarda su valor en cookies, almacenamiento local ni parámetros de URL. La clave se envía al endpoint en la cabecera `Authorization`. Los contactos no se muestran en pantalla; se descargan en el archivo. Cada nueva descarga requiere introducir la clave.

La pantalla puede abrirse sin autenticación; la protección de los datos está en el endpoint. No hace falta crear usuarios, sesiones ni un servicio adicional. La misma clave configurada en `NEWSLETTER_EXPORT_SECRET` habilita la descarga desde esta pantalla y el uso técnico del endpoint.

## Descargar mediante el endpoint

```http
GET /api/newsletter/subscribers?format=xlsx
Authorization: Bearer <NEWSLETTER_EXPORT_SECRET>
```

Ejemplo desde PowerShell, con la clave previamente cargada en la variable de entorno de la terminal:

```powershell
curl.exe --fail --show-error --header "Authorization: Bearer $env:NEWSLETTER_EXPORT_SECRET" --output "$env:USERPROFILE\Downloads\wgic26-suscriptores.xlsx" "https://TU_DOMINIO/api/newsletter/subscribers?format=xlsx"
```

El archivo `.xlsx` tiene una hoja **Suscriptores**, con filtros y cabecera fija:

1. Correo electrónico.
2. Nombre.
3. Apellido.
4. Empresa.
5. País.
6. Teléfono, conservado como texto para preservar `+` y ceros iniciales.
7. Fecha de alta, expresada en UTC y almacenada como fecha de Excel cuando es válida.

Los campos ausentes quedan vacíos. Si una fecha histórica no se puede interpretar, se conserva su texto original. Los textos que comienzan por `=` se almacenan como texto, sin fórmulas. Se exportan los registros que la base devuelve; no se infiere que equivalgan al historial completo ni a consentimiento para cualquier campaña futura.

## Otros formatos existentes

La misma autenticación protege **todos** los formatos de esta ruta:

- `?format=json` o sin `format`: campos completos, cantidad y fecha de generación.
- `?format=csv`: columnas anteriores `Email,Phone,Date`; los valores peligrosos para fórmulas se neutralizan.
- `?format=html`: vista de correo, teléfono y fecha; contenido escapado.

La ruta anterior no exigía autenticación. Los consumidores existentes deberán añadir la cabecera `Authorization`. No compartir una URL pública para descargar la base.

Una base configurada y vacía produce un Excel con sólo las cabeceras. Si falta la conexión a la base o falla su lectura/generación, la ruta devuelve 503, evitando entregar un archivo vacío como si la exportación hubiera sido correcta. Un formato no admitido devuelve 400.

Todas las respuestas llevan `Cache-Control: private, no-store, max-age=0` y `X-Content-Type-Options: nosniff`. Next.js gestiona además su propia cabecera `Vary`.

## Comprobación local sin contactos reales

Con Node.js 22.18 o posterior:

```powershell
node --test scripts/test-newsletter-export.mjs scripts/test-newsletter-download.mjs
npm run lint
npm run build
```

Las pruebas usan únicamente contactos ficticios de `example.org`. Comprueban autorización antes de acceder a datos, errores de configuración, XLSX real que se vuelve a abrir, columnas, caracteres acentuados, teléfonos, fechas, valores semejantes a fórmulas y una lista vacía.
