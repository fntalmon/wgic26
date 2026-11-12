# Archivo de WGIC26 — actualización del 12 de noviembre de 2026

Implementación local de la propuesta de Mònica Galindo del 4 de noviembre. Sin deploy.

## Referencias y criterios

Se leyeron completos los dos adjuntos: el texto y los enlaces del HTML, incluidas sus tres fotos incrustadas, y las dos diapositivas y notas del PPTX. Se utilizaron como referencias de distribución y navegación; sus cifras, enlaces `#` y anotaciones editoriales no se trataron como datos publicados ni como instrucciones ejecutables.

La identidad visual conserva los fondos verdes, colores, tipografía, botones, tarjetas y componentes del proyecto. La home sigue el orden del HTML: imágenes y mensaje principal, acceso al conocimiento, cifras del catálogo, ponentes, cuatro días en dos ciudades y entidades colaboradoras.

## Implementado

- Menú compartido de escritorio y móvil: About, Papers & posters, WGIC26 y News, con los submenús solicitados. Logo enlazado a la home.
- Corrección del reenvío de propiedades y referencia de los enlaces de Radix para permitir su navegación por teclado. Botones móviles con nombres traducidos y cierre sin botones anidados.
- Redirecciones permanentes mediante `permanentRedirect` (HTTP 308): `/plan-your-stay` → `/`, `/program/gaudi-year-2026` → `/`, `/exhibitors` → `/sponsors`.
- El idioma se elige mediante `NEXT_LOCALE`, con `NEXT_LOCALE_MANUAL` para una selección explícita. Las mismas URLs sirven EN, ES, CA, FR y PT; no existen versiones con prefijo de idioma. Se conserva la ruta real `/about/univeristy-of-lleida`.
- Home con las tres fotos reales extraídas del HTML, mensajes de cierre y CTA a comunicaciones, pósters y publicaciones. Carruseles manuales con controles traducidos y sin cambios automáticos mientras se lee.
- Catálogo común con selector de comunicaciones/pósters, búsqueda sin distinción de acentos, filtro por tema para las comunicaciones y filtro de material disponible. Estados sin resultados, catálogo vacío y material pendiente. Se mantienen los identificadores originales de los pósters como anclas enlazables.
- Footer con la estructura nueva, newsletter conectada al endpoint existente, redes, privacidad, condiciones y contacto actual `info@wgic26.org`.
- Sitemap con las rutas vigentes y las noticias existentes, sin páginas retiradas. `robots.txt` apunta al sitemap del dominio de las referencias.
- Metadatos localizados para los dos catálogos y encabezados internos con `h1` semántico.

## Fuente de las contribuciones

`src/data/oral-presentations.json` conserva una captura del mismo servicio Barter que utiliza el programa. Incluye **97 registros** de tipo confirmado `3384` (`Paper Presentation`), con ID de sesión, título, ponentes, instituciones, tema, fecha y sala. Excluye moderadores. Los ponentes registrados no equivalen a una lista completa de autores; la interfaz lo explica. Los títulos y metadatos científicos se conservan en el idioma original de la fuente, con interfaz traducida.

La captura mantiene el archivo consultable aunque el servicio externo deje de responder. Para actualizarla desde la misma fuente: `node scripts/refresh-oral-archive.mjs`, desde `landing-wgic26/`. El proceso sólo reemplaza el archivo después de obtener todos los registros y comprobar IDs únicos.

Los **32 pósters** proceden del catálogo confirmado existente en `src/data/posters.ts`; no se sustituyeron por listados privados o de revisión. No se modificaron sus títulos, autores ni identificadores.

Las cifras de la home describen estos catálogos consultables. No se publican 98 comunicaciones ni otros totales del HTML sin validación independiente. Se retiraron los contadores anteriores de inscripciones, ponentes e instituciones. No se publica un total de asistentes y no se utiliza 507 como tal.

## Contenidos y decisiones pendientes

1. **Materiales:** los 97 registros de Barter tenían `urlpaper` vacío al consultar la fuente; los 32 pósters confirmados tampoco tienen archivos o enlaces de material asociados. No se publicaron plantillas como si fueran presentaciones finales. La interfaz muestra el estado pendiente. Las comunicaciones se completan mediante `urlpaper` en Barter y refrescando la captura; los pósters mediante `materialUrl` en su catálogo, conservando el ID.
2. **Autoría completa:** la fuente del programa identifica ponentes, no todos los coautores. Una de las 97 comunicaciones tampoco tiene ponentes cargados. Incorporar las listas completas cuando la organización las entregue.
3. **Nota de prensa de cierre:** sólo se encontraron borradores editoriales vacíos en `content/drafts/wgic26-closing`. Los informes administrativos y de networking revisados no constituyen una nota de prensa. Las noticias existentes permanecen publicadas; no se redactó una nota sustitutiva.
4. **Asistencia y otras estadísticas:** falta una cifra validada de asistentes. Los informes administrativos distinguen registros y personas y no certifican asistencia presencial; no se sumaron categorías superpuestas ni se sustituyó la cifra por una estimación.
5. **Correo institucional definitivo:** se conserva `info@wgic26.org` hasta que la organización defina el contacto del archivo.

## Archivos principales

- `src/components/Navigation.tsx`, `Footer.tsx`, `NewsletterSignup.tsx` y `ui/sheet.tsx`.
- `src/app/HomeClient.tsx`, `HomeBannerSlider.tsx`, `SocialProof.tsx` y `KeynoteSpeakersCarousel.tsx`.
- `src/components/KnowledgeArchive.tsx`, páginas de comunicaciones y pósters y sus datos.
- Páginas retiradas, `src/app/sitemap.ts`, `robots.ts`, `sponsors/page.tsx` y `PageHeader.tsx`.
- `src/messages/{en,es,ca,fr,pt}.json`, fotos en `public/img/archive/` y scripts de actualización y verificación.
- `package.json`: el comando de lint usa `eslint src`, compatible con ESLint 9, en lugar del comando obsoleto `next lint`.

## Verificación

- `npm run build`: build de producción, lint y tipos completados correctamente.
- `npm run lint` y `node node_modules/typescript/bin/tsc --noEmit`: sin errores.
- `git diff --check`: sin errores de espacios.
- `scripts/test-knowledge-archive.cjs`: pruebas sobre el build de producción en los cinco idiomas. Verifica home localizada, controles del carrusel, teclado, redirecciones 308, selector, búsqueda con acentos, temas, disponibilidad, estados vacíos, anclas y newsletter. En móvil comprueba ausencia de desbordamiento horizontal, límites del menú, cierre mediante botón y Escape. Verifica también sitemap y carga de logos. No envía formularios ni crea suscripciones de prueba.

Se conservaron los archivos locales sin seguimiento que ya existían al comenzar. No se hizo commit, push ni deploy.
