# WGIC26 — Informe de cierre posterior al congreso

Revisión: **3 de noviembre de 2026**. Trabajo local, sin commit, push ni despliegue.
Este informe sustituye el informe local anterior y distingue el estado encontrado de los cambios de esta intervención. El punto de partida contenía 32 archivos versionados modificados, FARM y otros recursos sin seguimiento; no era un checkout limpio.

## A. Cambios que ya estaban realizados

- `/registration` mostraba el cierre; el cliente comercial de inscripción y la ruta de prueba no ofrecían un formulario público activo.
- Navegación de escritorio y móvil compartida, sin «Tu Estancia» ni «Conviértete en sponsor». El acceso institucional a patrocinadores seguía disponible.
- Formularios de newsletter, popup y CTA del blog retirados del árbol público. Sus componentes y APIs estaban conservados.
- Innovation Day, visitas técnicas y cena de gala sin botones de inscripción; patrocinadores sin captación comercial. `/exhibitors` reutilizaba Sponsors.
- Gran parte de las introducciones de Home y programa ya estaba en pasado. El carrusel ya usaba textos HTML de `next-intl` y ocultaba el texto inglés/CTA incrustado de las imágenes originales.
- Footer y contacto de estancia con `info@wgic26.org` como contacto institucional único, retirados `registration@` y `sponsorship@`.
- FARM ya estaba integrado desde `public/img/logos/FARM.jpg` en el catálogo compartido por Home, Sponsors y Exhibitors, sin enlace inventado. No se volvió a añadir ni se modificó su imagen.
- Ya estaban corregidos los enlaces a comités, comunicaciones e Innovation Day, rutas de avatares y la codificación de la imagen de Platinum de las visitas.
- Programa, ponentes, pósters, plantillas, comités y contenido científico permanecían disponibles. Se conservaron los cambios locales anteriores que ya resolvían el pedido.

La auditoría detectó pendientes concretos: previsiones antiguas en estadísticas, cifras contradictorias en banners, carta de bienvenida aún en futuro, propuestas de talleres que anunciaban actividades, páginas de estancia/viajes todavía públicas con información promocional, cuatro noticias sin variantes traducidas y algunos metadatos con lenguaje previo al congreso.

## B. Cambios realizados ahora

### Home y cifras

- Añadido agradecimiento general y fechas del evento bajo el carrusel, en cinco idiomas, sin total global.
- Conservado `SocialProof`: ahora muestra las cuatro cifras indicadas en el pedido desde `src/data/congress-summary.ts`: **400 personas inscritas**, **142 ponentes**, **32 autores de pósters**, **41 instituciones y patrocinadores**. Por indicación del usuario del 4 de noviembre de 2026, se retiró la aclaración bajo las estadísticas en los cinco idiomas. Se conserva la etiqueta de personas inscritas. La cifra de 400 procede de la propuesta de Sònia recogida en el pedido; no se hizo una nueva validación con registros o servicios externos.
- Retiradas del componente las previsiones 120+/1000+/35+ y el ranking de países no validado. Se sustituyeron las menciones de 137 trabajos, 31 países, 98 y +100 presentaciones de Home por descripciones sin totales pendientes.
- El contador de Sponsors/Exhibitors usa **41** de forma independiente del catálogo. No suma categorías ni cambia al añadir logos; se eliminó el sufijo «+» de ese resultado.
- No se emplearon 507 asistentes ni el título «722 Gracias». Las claves antiguas no montadas y los originales gráficos permanecen conservados; no constituyen resultados públicos del congreso.

### Archivo, idiomas y noticias

- Carta de bienvenida de `/about/congress` pasada al pasado, sin invitación vigente a participar. Se mantuvieron temas, fechas y atribuciones existentes.
- La tabla histórica de fechas ya no dice «inscríbete ahora», «escríbenos» o equivalentes para inscripciones, partners y sponsors: esos hitos muestran el cierre en los cinco idiomas.
- Propuestas de talleres presentadas como archivo. Los objetivos y entregables se expresan como intenciones históricas; no se afirma que se publicaran manifiestos, informes o fichas sin confirmación.
- `/plan-your-stay` y `/travel` redirigen temporalmente con el mecanismo existente de Next.js a `/about/locations` en los cinco idiomas. Las URLs antiguas siguen resolviendo sin 404 y sin ofrecer planificación o reservas obsoletas.
- Introducciones del blog y de ponentes actualizadas. Las noticias previas al cierre muestran un aviso de archivo que explica que sus convocatorias están cerradas.
- Retiradas las invitaciones vencidas que quedaban en las noticias originales y actualizado el contexto de BIG4LIFE al pasado; preservados sus contenidos científicos y fechas.
- Añadidas **16 variantes** (`es`, `ca`, `fr`, `pt`) de las cuatro noticias que sólo existían en inglés: convocatoria ampliada, número especial de Elsevier, alianzas con el Sur Global y REBUILD. Son traducciones/adaptaciones de archivo de material existente, sin declaraciones nuevas de cierre ni resultados de publicación inventados. Las cinco noticias cuentan ahora con archivos para los cinco idiomas.
- Autores, cargos y biografías del blog localizados a partir de sus datos existentes. Fechas del listado, detalle y noticias relacionadas formateadas con UTC para conservar el día editorial en cualquier huso horario.
- Metadatos obsoletos de congreso, comités, sedes, organizadores, universidad, Gaudí, ponentes y patrocinadores reutilizan sus textos traducidos mediante `src/lib/archive-metadata.ts`. Los metadatos del índice del blog también se traducen.
- Preparados cinco borradores vacíos de la noticia final en `content/drafts/wgic26-closing`, con fecha **2026-10-31**, instrucciones de incorporación y atribución pendiente. El cargador sólo lee `content/blog`: no se publicó una noticia ficticia ni se añadió una nueva ruta pública de cierre.

### Archivos de esta intervención

Modificados respecto del estado encontrado (no respecto de HEAD):

- `content/blog/call-for-papers-deadline-extended.md`
- `content/blog/elsevier-special-issue-urban-forestry.md`
- `content/blog/green-infrastructure-global-south-partnerships.md`
- `content/blog/wgic26-at-rebuild-2026.md`
- `content/blog/why-green-roofs-dont-survive-first-decade-big4life.ca.md`
- `content/blog/why-green-roofs-dont-survive-first-decade-big4life.es.md`
- `content/blog/why-green-roofs-dont-survive-first-decade-big4life.fr.md`
- `content/blog/why-green-roofs-dont-survive-first-decade-big4life.md`
- `content/blog/why-green-roofs-dont-survive-first-decade-big4life.pt.md`
- `src/app/HomeClient.tsx`
- `src/app/about/congress-committee/page.tsx`
- `src/app/about/congress/page.tsx`
- `src/app/about/locations/page.tsx`
- `src/app/about/organisation-committee/page.tsx`
- `src/app/about/univeristy-of-lleida/page.tsx`
- `src/app/about/venue/page.tsx`
- `src/app/blog/[slug]/page.tsx`
- `src/app/blog/page.tsx`
- `src/app/exhibitors/page.tsx`
- `src/app/plan-your-stay/page.tsx`
- `src/app/program/gaudi-year-2026/page.tsx`
- `src/app/program/speakers/page.tsx`
- `src/app/program/workshops/page.tsx`
- `src/app/sponsors/page.tsx`
- `src/app/travel/page.tsx`
- `src/components/SocialProof.tsx`
- `src/lib/blog.ts`
- `src/messages/ca.json`
- `src/messages/en.json`
- `src/messages/es.json`
- `src/messages/fr.json`
- `src/messages/pt.json`

Nuevos:

- `content/blog/call-for-papers-deadline-extended.ca.md`
- `content/blog/call-for-papers-deadline-extended.es.md`
- `content/blog/call-for-papers-deadline-extended.fr.md`
- `content/blog/call-for-papers-deadline-extended.pt.md`
- `content/blog/elsevier-special-issue-urban-forestry.ca.md`
- `content/blog/elsevier-special-issue-urban-forestry.es.md`
- `content/blog/elsevier-special-issue-urban-forestry.fr.md`
- `content/blog/elsevier-special-issue-urban-forestry.pt.md`
- `content/blog/green-infrastructure-global-south-partnerships.ca.md`
- `content/blog/green-infrastructure-global-south-partnerships.es.md`
- `content/blog/green-infrastructure-global-south-partnerships.fr.md`
- `content/blog/green-infrastructure-global-south-partnerships.pt.md`
- `content/blog/wgic26-at-rebuild-2026.ca.md`
- `content/blog/wgic26-at-rebuild-2026.es.md`
- `content/blog/wgic26-at-rebuild-2026.fr.md`
- `content/blog/wgic26-at-rebuild-2026.pt.md`
- `content/drafts/wgic26-closing/README.md`
- `content/drafts/wgic26-closing/wgic26-closing.ca.md`
- `content/drafts/wgic26-closing/wgic26-closing.en.md`
- `content/drafts/wgic26-closing/wgic26-closing.es.md`
- `content/drafts/wgic26-closing/wgic26-closing.fr.md`
- `content/drafts/wgic26-closing/wgic26-closing.pt.md`
- `src/data/congress-summary.ts`
- `src/lib/archive-metadata.ts`
- `scripts/verify-post-congress.py`: comprobación HTTP y de traducciones reproducible, sólo contra localhost.
- `POST-CONGRESS-CHECKS.json`: resultados estructurados de la comprobación final.
- `POST-CONGRESS-REPORT.md`: este informe actualizado.

No se añadieron dependencias ni se modificaron APIs, arquitectura de rutas/idiomas, configuración de correo, registros de Hélice/Zoho, datos del programa ni servicios externos.

## C. Pendientes de terceros

| Pendiente | Responsable / siguiente dato necesario | Estado local |
| --- | --- | --- |
| Cifras finales de países, comunicaciones y presentaciones orales | Sònia y organización: validar definición y recuento final | No se presentan como resultados en Home. Los recuentos de catálogos, filtros y agenda se conservan como tales; no demuestran asistencia. |
| Newsletter hacia WGIN | Sònia/organización: proporcionar la URL oficial de suscripción | Sólo se encontró el dominio institucional y el sitio de premios, no un destino específico de suscripción. No se creó una redirección genérica ni ficticia. El acceso había sido retirado previamente y su restitución hacia WGIN queda pendiente; se prioriza la propuesta más reciente de Sònia cuando exista el destino. APIs y registros intactos. |
| Noticia final del 31/10/2026 | Darío: newsletter final oficial; Ignasi/organización: aprobación editorial y atribución | No apareció el texto definitivo en noticias ni en los documentos locales revisados. Cinco borradores preparados fuera del directorio publicado. |
| Fotografías | Gabriel, coordinado por Ignasi: confirmar publicación, selección, pies y créditos | No se encontró galería oficial posterior al evento montada en las rutas públicas. Hay imágenes de sedes, proyectos, ponentes y ediciones anteriores. No se descargaron ni publicaron fotos nuevas. |
| Vídeos | Organización: custodia, edición, selección y enlaces aprobados | Se conserva el vídeo introductorio existente en About. No hay nuevo reproductor de sesiones. El programa y la futura noticia final son lugares apropiados para enlaces aprobados. |
| Bloques señalados en capturas | Ignasi: capturas o identificación concreta | Se resolvieron los bloques evidentemente obsoletos; no se adivinaron otros. |
| URL de FARM | Organización/FARM: URL oficial si desean enlazar el logo | Logo ya disponible y conservado sin enlace ficticio. |

Fotografías: la carpeta facilitada fue `https://kdrive.infomaniak.com/app/share/1580315/7baf0449-2181-4d42-ba49-9c6e33a8d187`; no resultó accesible mediante la herramienta de consulta. La aprobación de Gabriel sigue siendo necesaria aunque la carpeta sea accesible por otra vía. Para una futura selección aprobada, conviene reutilizar los bloques de imágenes del blog/Next Image y situar una galería en la noticia final, enlazada desde Home; deberá contar con tamaños responsive, carga diferida, optimización y textos alternativos. No se incorporó ninguna galería ni imagen generada por IA.

El programa externo mantiene su soporte previo de español e inglés, con inglés como alternativa para los otros idiomas. No se alteró esa integración ni se tradujeron automáticamente sus datos científicos externos. Las traducciones de interfaz y los archivos de las noticias sí están completos para los cinco idiomas.

## D. Verificaciones técnicas

- `npm run lint`: correcto, sin errores ni advertencias en la ejecución final.
- `npm run build`: correcto en la ejecución final; compilación, lint, validación de tipos y generación de 49 páginas.
- `npx tsc --noEmit`: correcto en la ejecución final.
- `git diff --check`: correcto.
- Revisión de producción local mediante `python scripts/verify-post-congress.py http://localhost:3100 POST-CONGRESS-CHECKS.json`: **195 comprobaciones (39 rutas por cada uno de los cinco idiomas)**; **195 correctas**, cero errores.
- **157 imágenes locales** (incluidos fondos), **39 destinos internos y anclas**, más las descargas/recursos locales enlazados: sin errores en la comprobación final.
- Comprobados: idioma HTML, rutas y redirecciones, traducciones de seis espacios de claves (incluidos arrays de talleres), títulos de cada noticia según idioma, aviso histórico, cifras y etiquetado de inscripciones, ausencia de formularios y CTA obsoletos, ausencia de enlaces activos a Hélice, footer con el único correo institucional y FARM sin duplicados en Home/Sponsors/Exhibitors.
- Verificado que la ruta del borrador de cierre devuelve 404 y no aparece en el listado publicado. Las rutas del contenido histórico siguen accesibles.
- Límites: no se pudo realizar una revisión visual interactiva en escritorio/móvil porque el host del navegador y la conexión nativa no estaban disponibles. Se revisaron las clases responsive existentes, pero esto no sustituye la comprobación visual del carrusel, menús y logos antes de publicar. El rastreador verifica enlaces locales; no garantiza disponibilidad permanente de sitios externos ni de los datos upstream del programa.
- No se desplegó a producción y no se enviaron correos ni se escribieron registros en servicios externos.
