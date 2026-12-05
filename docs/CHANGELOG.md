# Registro de cambios

## 5.0: mapa completo de Leónida y rediseño editorial (2026-12-05, sin commit)

Sin cambios de esquema ni de `SEED_VERSION`, y sin dependencias nuevas. Los datos nuevos se siembran de forma aditiva y una sola vez. Detalle del mapa en `docs/LEONIDA_MAP_AUDIT.md`.

### Mapa

- **Inventario: de 114 a 186 lugares, todos con fuente oficial.**
  - 48 del póster oficial imprimible: 27 aguas, 10 carreteras con todos sus escudos, 8 subdivisiones de condado y 3 rótulos que faltaban.
  - 24 que nombra la web oficial:
    - 9 con la posición del barrio que cita la fuente;
    - 15 sin posición publicada, que van solo en la lista (`src/lib/seed/map-additions.ts`).
- **Cinco niveles de evidencia** que no se mezclan: confirmado oficialmente, identificado visualmente, identificación comunitaria, hipótesis y sin verificar. Se ven en la ficha, el filtro y la leyenda (`EVIDENCE_LEVELS`, `EVIDENCE_META`, `EvidenceBadge`).
- **Coordenadas trazables.** Se guardan los píxeles originales del póster (`coordSource`) o el barrio del que se hereda la posición (`anchor`). Nada se presenta como exacto.
- **Interfaz** (`src/components/map/InteractiveMap.tsx`, reescrito):
  - agrupación de marcadores sin dependencias;
  - lista «N lugares en este punto» para posiciones compartidas;
  - filtros por grupo de categorías y por nivel;
  - búsqueda y contador vivo;
  - lista separada para los lugares sin posición;
  - ficha con fuentes, revisión, personajes, relacionados, «en esta zona» y «cerca en el mapa»;
  - escudos secundarios de cada carretera;
  - estado en la URL (`?cat=`, `?nivel=`, `?q=`), con el título de la pestaña siguiendo a la selección;
  - en móvil, hoja inferior y lugar centrado en la parte visible.
- **Página de cada lugar** (`/mapa/<slug>`): texto completo, datos, fuentes con su evidencia y nivel. La sección de método muestra recuentos reales por precisión y por evidencia.
- **Personajes:** nueva sección «Sus lugares en el mapa».
- **Panel:** el esquema de validación admite los campos nuevos, para que guardar desde el panel no los borre (`src/lib/entry-schema.ts`).

### Rediseño editorial

- **Fuera la estética de terminal:**
  - las etiquetas y cifras pasan de monoespaciada a sans (`.t-kicker`, `.t-label`, `.t-num` y 59 reglas de módulos CSS);
  - la monoespaciada queda solo para código, atajos de teclado y campos técnicos del panel.
- **Portada:**
  - cabecera con la fecha de lanzamiento;
  - mapa con recuentos reales y las categorías principales;
  - guías por temas;
  - títulos de sección con el mismo estilo.
- **Secretos:** sin «expediente», números de caso ni sellos. Se presentan con categoría y nivel de verificación.
- **Cabecera:** «GTA VI ya está a la venta» y los días desde el lanzamiento, sin el punto «en directo».
- **Textos de interfaz** revisados en guías, comunidad, garaje, metodología, perfil, noticias y búsqueda.

### Contenido

- **Títulos SEO de `/mapa`, `/guias` y `/secretos`:** ya no prometen coleccionables o misiones que aún no existen, ni llaman «verificadas» a las teorías.
- **Corrección de redacción** en la guía de progreso: «expedientes de secretos» → «secretos». Se aplica una vez y solo si la frase sigue intacta (`ensureCopyFixes`, `meta.copy_fixes`).

### Comprobaciones

- `tsc --noEmit` y `next build`: sin errores ni avisos.
- Las 186 entradas de lugar validan con el esquema del panel sin perder claves.
- **Siembra** probada en copias de la base (`VACUUM INTO`):
  - es idempotente;
  - respeta las ediciones;
  - el índice de búsqueda se actualiza;
  - `PRAGMA integrity_check` da `ok`.
- **Rutas:** públicas → 200; `/perfil`, `/admin…`, `/comunidad/nuevo` y `/bienvenida` → 307; inexistentes → 404; API sin sesión → 401/403; 186 fichas del mapa en el sitemap.
- **A 375 y 1440 px**, sin desbordamiento horizontal ni errores de consola: mapa, filtros, grupos, fichas, portada, secretos, personajes y guías.

### Pendiente

- Revisión visual del panel con sesión (P1-10).
- Datos de mapas comunitarios (licencia).
- Delimitación de Leonida Keys.
- Comprobación en partida para subir la precisión de cualquier posición.

## 4.0: auditoría de producto (2026-12-05)

Auditoría completa (producto, visual, seguridad, SEO y rendimiento) y correcciones P0/P1. Sin cambios de diseño, de esquema de base de datos ni de `SEED_VERSION`, y sin dependencias nuevas.

### Seguridad

- **Markdown:** las rutas internas ya no admiten `\` ni empiezan por `//` o `/\`. Evita enlaces externos disfrazados de internos en comentarios y publicaciones (`src/lib/markdown.ts`).
- **Limitador:** la IP sale del último proxy de confianza, no del primer valor de `X-Forwarded-For`, que elige el cliente. Nueva variable opcional `TRUSTED_PROXY_HOPS` (`src/lib/rate-limit.ts`).
- **Inicio de sesión:**
  - límite por cuenta de 10 intentos cada 15 minutos, además del límite por conexión;
  - el mismo cálculo scrypt para correos inexistentes, para no revelar qué cuentas existen (`src/app/actions/auth.ts`, `src/lib/passwords.ts`).
- **Cambio de contraseña:** cierra las demás sesiones del usuario y admite 5 intentos cada 15 minutos (`src/lib/auth.ts`, `src/app/actions/auth.ts`, `src/app/perfil/ProfileForms.tsx`).
- **Panel:** el resumen (`/admin`) comprueba el permiso por sí mismo, como el resto de páginas del panel (`src/app/admin/page.tsx`).
- **Comentarios:** la ruta que se revalida se calcula en el servidor (`src/app/actions/community.ts`).
- **Cabeceras:** `Content-Security-Policy` de base, `Cross-Origin-Opener-Policy` y `Strict-Transport-Security` en producción (`next.config.ts`).

### SEO

- Se quita la canónica global del layout, que hacía que el 404 y las páginas de acceso apuntaran a la portada (`src/app/layout.tsx`).
- Las categorías de guías y noticias sin contenido publicado llevan `noindex, follow` (`hasIndexableEntries` en `src/lib/content.ts`).
- Paginación de noticias: canónica propia por página, «· Página N» en el título y 404 fuera de rango.
- `robots.txt` sin la directiva `Host`.
- Sitemap: las categorías solo entran con contenido que no sea de demostración.

### Documentación

- Nuevos:
  - `docs/PRODUCT_AUDIT.md`;
  - `docs/VISUAL_AUDIT.md`;
  - `docs/SECURITY_AUDIT.md`;
  - `docs/SEO_AUDIT.md`;
  - `docs/ROADMAP.md`;
  - `docs/CHANGELOG.md`.
- Actualizados:
  - README: SEO, pendientes y despliegue;
  - `.env.example`: `TRUSTED_PROXY_HOPS`.

### Comprobaciones

- `tsc --noEmit` y `next build`: sin errores ni avisos (42 páginas).
- 34 rutas públicas → 200; 6 protegidas → 307; 5 inexistentes o fuera de rango → 404.
- Pruebas de enlaces en Markdown, *fuzzer* XSS, extracción de IP, límite por cuenta, tiempos de inicio de sesión y borrado de sesiones.
- CSP sin infracciones en el build de producción: mapa, búsqueda, comparador y fichas.

## Publicación en GitHub (2026-12-05)

- `cd5201d`: licencia MIT para el código y la documentación. La marca GTA6HUB y el material de terceros quedan fuera.
- `dabfd0c`: informe de publicación.
- `3a776fc`: publicación inicial (251 ficheros). Sin secretos, bases de datos ni material de Rockstar. Incluye la corrección del enlace anidado en el estado «imagen no disponible». Detalle en `docs/GITHUB_PREPARATION_AUDIT.md` y `docs/GITHUB_PUBLICATION_REPORT.md`.

## 3.0: reconstrucción (anterior a Git)

Identidad visual, mapa con teselas propias, garaje y comparador, personajes, auditoría de recursos y marca. Detalle en:

- `docs/IMPLEMENTATION_REPORT.md`;
- `docs/BRAND_IMPLEMENTATION_REPORT.md`;
- `docs/RESOURCE_AUDIT.md`.
