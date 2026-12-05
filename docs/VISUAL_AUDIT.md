# Auditoría visual

> **Actualización 5.0 (2026-12-05):** rediseño editorial. Etiquetas, cifras y metadatos pasan de monoespaciada a sans, y desaparecen el lenguaje y los adornos de «archivo» (expedientes, números de caso, sellos, códigos de sección). La monoespaciada queda solo para código, atajos de teclado y campos técnicos del panel. El mapa tiene interfaz nueva: ver `docs/LEONIDA_MAP_AUDIT.md`. Las capturas y observaciones de abajo corresponden a la fase 4.0.

Fecha: 2026-12-05. Continúa la revisión visual de la fase 3.0 (`docs/IMPLEMENTATION_REPORT.md`, `docs/BRAND_IMPLEMENTATION_REPORT.md`). En esa fase se corrigieron:

- el menú móvil que quedaba bajo el mapa;
- el desbordamiento del comparador en móvil;
- el contador del mapa;
- el enlace anidado del estado «imagen no disponible».

## 1. Método

1. **Comprobación automática en el navegador**, ejecutada en cada página tras recorrerla entera, para cargar las imágenes perezosas y lanzar las animaciones de entrada:
   - elementos que se salen del ancho de la pantalla y desplazamiento horizontal del documento;
   - imágenes sin `alt` y rotas;
   - número de `<h1>`;
   - emojis en el texto;
   - restos de maquetación («lorem ipsum», «undefined», «NaN», «[object …]»);
   - secciones vacías;
   - en móvil, controles de menos de 24×24 px.
2. **Capturas** de comprobación en móvil y escritorio.
3. **Comprobación de enlaces anidados** (`<a>` dentro de `<a>`) sobre el HTML servido.

**Anchos:**

- **móvil** de 375×812, con agente de usuario de Android y pantalla táctil emulada;
- **escritorio** de 1440×900.

**Limitación.** El panel del navegador del asistente es estrecho y reduce las capturas de escritorio. Por eso el escritorio se evaluó sobre todo con la comprobación automática, y las capturas se usaron para el móvil, que se ve a tamaño real.

## 2. Resultados

### Móvil (375 px): 26 páginas

`/`, `/mapa`, `/mapa/vice-city`, `/noticias`, una noticia, `/guias`, una guía, una categoría de guías vacía, `/garaje`, una ficha de vehículo, `/garaje/comparar`, `/personajes`, una ficha de personaje, `/secretos`, un secreto, `/coleccionables`, `/herramientas`, `/comunidad`, `/comunidad/normas`, `/metodologia`, `/aviso-legal`, `/privacidad`, `/entrar`, `/registro`, `/buscar?q=vice` y un 404.

| Comprobación | Resultado |
| --- | --- |
| Desplazamiento horizontal del documento | 0 páginas |
| Elementos fuera de la pantalla (sin contenedor que los recorte) | 0 |
| Imágenes sin `alt` / rotas | 0 / 0 |
| `<h1>` por página | 1 en todas |
| Emojis | Ninguno (la flecha tipográfica «↗» de los enlaces externos no cuenta) |
| Restos de maquetación | Ninguno. El detector marcó «todo» y «nan», pero eran palabras en español («todo», «Hernán»…) y etiquetas en mayúsculas por CSS, no errores |
| Secciones vacías | 0 |
| Controles pequeños | 1: la casilla de aceptación del registro (14×18 px). Está dentro de una etiqueta de 49 px de alto que también la activa, así que el área táctil real es suficiente. Mejora estética en P3 |

### Escritorio (1440 px): 9 páginas principales

Portada, mapa, ficha del mapa, noticias, guías, garaje, comparador, personajes y ficha de personaje: sin desbordamientos, sin imágenes rotas o sin `alt` y con un único `<h1>`.

### Enlaces anidados

0 en las 9 páginas con tarjetas (portada, personajes, garaje, noticias, guías, secretos, mapa, comunidad y herramientas), en el build de producción.

### Estados

| Estado | Observación |
| --- | --- |
| Vacío | Las categorías sin contenido (p. ej. «Coleccionables» en guías) muestran el índice de secciones con contador «—» y un aviso editorial, no una rejilla vacía. Ahora además no se indexan (`docs/SEO_AUDIT.md`, SEO2) |
| Error 404 | Página propia con el código 404 real |
| Error de servidor | `error.tsx` propio. No se forzó un error para capturarlo |
| Carga | No hay `loading.tsx`. Todas las páginas se generan en el servidor y llegan completas (TTFB local de 20 a 30 ms); el mapa muestra su propio estado mientras carga Leaflet |
| Sin material oficial (`OFFICIAL_MEDIA=off`) | Revisado en la fase de publicación: estados editoriales con enlace a la galería de Rockstar, sin enlaces anidados |

## 3. Dirección creativa: observaciones

- **Paleta y logo:** sin cambios en esta fase, como pide el encargo. El logo aparece en la cabecera, en la firma de las fuentes («Sources») y en las pantallas de acceso, con la variante adecuada al fondo.
- **Portada:** composición variada, no una rejilla repetida:
  - portada a sangre con la ilustración oficial;
  - rejilla de regiones con capturas;
  - lista de guías con imagen destacada;
  - carrusel de personajes;
  - bloques de noticias y secretos.

  Las secciones se revelan al desplazarse; la comprobación esperó a que terminara la animación.
- **Sin elementos de relleno:** ningún emoji, ilustración inventada ni dato ficticio en las 26 páginas.
- **Etiquetas de verificación:** visibles en noticias, secretos y fichas («Oficial», «Teoría», «Pendiente»…).

## 4. Pendiente

| Prioridad | Qué | Por qué está pendiente |
| --- | --- | --- |
| **P1** | **Área con sesión:** `/perfil`, `/bienvenida`, `/comunidad/nuevo` y el panel `/admin` (resumen, contenido, editor, medios, moderación, usuarios, registro), en móvil y escritorio | Requiere iniciar sesión. El clasificador de seguridad del asistente bloqueó crear una cuenta de administración de prueba, y las credenciales de `.env.local` no se leen. Para cerrarlo, el titular puede entrar con su cuenta y revisarlo, o autorizar expresamente una cuenta de prueba local |
| P3 | Casilla del registro | Aumentarla a 20 px por coherencia visual (ya es accesible por la etiqueta) |
| P3 | Página de error de servidor | Forzar un error en desarrollo y revisar la composición de `error.tsx` en móvil |
