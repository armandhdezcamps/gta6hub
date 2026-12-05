# Informe de implementación — MASTER REBUILD 3.0

Fecha: 2026-12-05 · Proyecto: GTA6HUB (raíz del repositorio).

Este informe dice lo que hay y lo que falta. Cuando algo no se ha podido verificar, se indica.

Documentos relacionados:

- [`RESOURCE_AUDIT.md`](RESOURCE_AUDIT.md): auditoría fichero a fichero, generada.
- [`BRAND_ASSET_INVENTORY.md`](BRAND_ASSET_INVENTORY.md)
- [`BRAND_GUIDELINES.md`](BRAND_GUIDELINES.md)
- [`BRAND_IMPLEMENTATION_REPORT.md`](BRAND_IMPLEMENTATION_REPORT.md)

---

## 1. Resumen

| Área | Estado |
| --- | --- |
| Auditoría de recursos | **Hecha.** 304 ficheros (430,6 MB), 0 duplicados, 287 imágenes en un registro central con procedencia y licencia |
| Marca GTA6HUB | **Integrada.** 8 variantes separadas de la lámina, logo principal intacto, `BrandLogo` en todos los puntos de contacto |
| Portada | **Reconstruida.** Composición de revista con ilustración oficial, mosaico de regiones, reparto, mapa y comunidad |
| Mapa de Leónida | **Funcional** sobre el póster oficial. 114 puntos, todos con precisión, fuente y verificación. Sin georreferenciación |
| Garaje | **Honesto.** 7 vehículos con nombre oficial. Sin estadísticas ni imágenes, y así se muestra. El comparador solo compara datos comparables |
| Personajes | **Reconstruido.** 8 fichas con retrato oficial, relaciones documentadas con fuente y galería. Sin grafo |
| Secretos | **Base de datos con ficha.** 8 entradas con imagen, ubicación, cuadrícula, fecha, verificación y spoilers |
| Noticias y guías | **Con imagen y fuentes.** 8 noticias y 3 guías |
| Procedencia | **En todas las fichas.** Fuente, editor, publicación, consulta, evidencia, licencia, autor y fecha de revisión |
| Comunidad, herramientas, cuentas, admin | **Conservados** y adaptados a la nueva marca |
| Auditoría visual | **Hecha** a 1440×900 y 375×812, con una segunda pasada de arte. El panel de administración no se revisó en pantalla (sección 9) |
| Compilación | `tsc --noEmit` y `next build` sin errores (sección 11) |

---

## 2. Recursos

### Encontrados

| Carpeta | Contenido | Ficheros |
| --- | --- | --- |
| `GTAVI_Artwork_Wallpapers/` | Ilustraciones, fondos, postales y el mapa oficial (póster de pantalla 2805×3840 e imprimible 5775×7900) | 146 |
| `GTAVI_Screenshots/` | Capturas oficiales por lugar y personaje | 138 |
| `LOGOS_GTA/` | Logo principal, lámina de variantes y una ilustración «VI» (excluida) | 3 |
| `GTA_VI_HUB_RESOURCE_STARTER/` | Kit de arranque: documentación, esquemas y CSV de ejemplo | 9 |
| `recursos/` | Seis ficheros de texto con URL de referencia (uno vacío) | 6 |
| Raíz | `README.md`, `tsconfig.tsbuildinfo` | 2 |

### Usados y sin usar (del registro de 287)

| Uso | Recursos |
| --- | --- |
| En la web (código o contenido) | 99 |
| Originales de derivados (marca ×2, teselas del mapa ×1) | 3 |
| Excluidos | 19 |
| Disponibles sin usar | 166 |

Los 166 sin usar son material oficial publicable con `OFFICIAL_MEDIA=on`: más capturas de lugares, más arte de personajes y postales. Están en el registro con su ficha completa y aparecen en el selector de imagen del editor del panel. No se han metido en páginas para rellenar.

### Excluidos

- 18 fondos «With_Logos», con logotipos de Rockstar impresos.
- `LOGOS_GTA/imagen_secundaria_chula.png`, con estilo del logotipo «VI» de Rockstar y autoría desconocida.

### No descargado ni importado

- No se volvió a descargar nada que ya estuviera en el repositorio.
- No se extrajo nada de GTABase, cuyos términos lo prohíben.
- No se importaron datos de Leonida Waypoint, GTA Rookie ni Six Intel HQ, porque no tienen una licencia de reutilización compatible.
- Los CSV del kit de arranque solo tienen una fila de ejemplo cada uno: no se importaron como datos.

---

## 3. Permisos pendientes

| Recurso | Situación | Qué hace la web |
| --- | --- | --- |
| 266 imágenes oficiales de Rockstar (capturas, arte, postales, mapa) | La galería de prensa no publica una licencia de redistribución para medios digitales. Estado `pending-rights` | Solo se muestran con `OFFICIAL_MEDIA=on`. Con `off`, valor por defecto en `.env.example`, se ocultan y aparece un estado editorial con enlace a la galería oficial |
| Teselas del mapa | Derivan del póster oficial | Mismo interruptor: sin permiso no hay mapa base. Los puntos y la lista se siguen viendo |
| Logos GTA6HUB | Aportados por el propietario del proyecto | Uso libre en la web |

**Antes de producción** hay que decidir una de estas dos opciones:

- obtener confirmación de Rockstar/Take-Two para el uso editorial;
- desplegar con `OFFICIAL_MEDIA=off`.

En esta máquina, `.env.local` tiene `OFFICIAL_MEDIA=on` solo para desarrollo y revisión.

---

## 4. Mapa de Leónida

### Cómo funciona

- **Base:** el póster oficial imprimible (5775×7900), troceado en 954 teselas JPEG de 256 px (zooms 0–5) con `scripts/build-map-tiles.mjs`. El original no se toca. Las teselas viven en `data/map-tiles/` y se sirven por `/tiles/…` respetando `OFFICIAL_MEDIA`.
- **Motor:** Leaflet 1.9.4 con `CRS.Simple` (un plano de imagen, no un mapa geográfico).
- **Coordenadas:** normalizadas 0..1 sobre el póster (`x` hacia la derecha, `y` hacia abajo). Se validan con zod: 0 ≤ x, y ≤ 1, o `null` si no se conocen.
- **Cuadrícula:** la del propio póster (columnas 1–9, filas A–M). Cada punto lleva su celda, se muestra en la ficha y se puede buscar.
- **Interfaz:**
  - pines con «aguja» para no tapar los rótulos impresos;
  - puntos compactos en los zooms lejanos;
  - filtros por categoría, búsqueda, lista, «ocultar visitados»;
  - ficha lateral con fuentes;
  - enlace profundo `/mapa/{slug}`;
  - progreso de visitados.

### Estado de calibración

**El mapa no está georreferenciado ni calibrado con coordenadas del juego.** El póster es una ilustración y no hay garantía de que su escala sea uniforme. Por eso:

- todas las posiciones se refieren al póster, no al mundo del juego;
- ningún punto lleva precisión `exact`;
- **approximate (107 puntos):** el punto marca el **rótulo impreso** en el póster (ciudades, barrios, lugares);
- **area (7 puntos):** condados y regiones; el punto marca el centro aproximado del rótulo o de la zona, no un límite;
- no hay polígonos de regiones: el póster no dibuja límites administrativos precisos y no se han inventado.

Para calibrar de verdad haría falta tomar en partida puntos de control reconocibles (muelles, cruces, faros), con su posición en el póster, y ajustar una transformación (afín o por tramos). Es la primera tarea de la sección 12.

### Ubicaciones

| Categoría | Puntos | Fuente |
| --- | --- | --- |
| Regiones y condados | 11 | Póster oficial; las 6 regiones presentadas además en la web oficial («Only in Leonida») |
| Ciudades y barrios | 38 | Rótulos del póster |
| Lugares de interés | 35 | Rótulos del póster |
| Otros rótulos del mapa | 30 | Rótulos del póster |
| **Total** | **114** | Todos con posición, cuadrícula, precisión y fuente |

Verificación:

- **113 puntos `official`.** Su nombre y posición están impresos en material oficial.
- **1 punto `pending`: Leonida Keys.** El póster no rotula «Leonida Keys» como región, sino los cayos uno a uno. El punto marca el arco de cayos del sur como identificación de la redacción, y así se explica en la ficha.

Categorías **vacías a propósito**, porque nada se ha verificado en partida: coleccionables, misiones, actividades, garajes, gasolineras, restaurantes, secretos y tiendas. La web lo dice en `/coleccionables` y en el mapa, y no muestra puntos de relleno.

---

## 5. Garaje

| Vehículo | Fabricante | Edición | Fuente | Estadísticas | Imagen |
| --- | --- | --- | --- | --- | --- |
| Crest Kayak | Crest | — | Galería oficial · Screenshots | Pendientes | Pendiente |
| Shitzu Squalo | Shitzu | — | Galería oficial · Screenshots | Pendientes | Pendiente |
| Dinka Enduro | Dinka | — | Galería oficial · Screenshots | Pendientes | Pendiente |
| Vapid Ganado Retro Build | Vapid | — | Galería oficial · Screenshots | Pendientes | Pendiente |
| '67 Vapid Dominator Buggy | Vapid | — | Galería oficial · Screenshots | Pendientes | Pendiente |
| '55 Vapid Stanier | Vapid | Vintage Vice City Pack | Galería oficial · Vintage Vice City Pack | Pendientes | Pendiente |
| '95 Grotti Cheetah | Grotti | Ultimate Edition | Galería oficial · Ultimate Edition Benefits | Pendientes | Pendiente |

- **Por qué no hay estadísticas.** Rockstar no las ha publicado y la redacción no las ha medido. Los campos son `null` y la interfaz muestra «Pendiente» con una pista rayada. No hay cifras inventadas ni importadas de bases de terceros.
- **Por qué no hay imagen.** Los nombres salen de los pies de foto de la galería web oficial. Ninguna captura del repositorio se ha asociado a un vehículo, porque no se puede demostrar la correspondencia sin suponerla. Además, las fotos del Vintage Vice City Pack y de la Ultimate Edition están en galerías que no forman parte de los recursos. Cada ficha indica en qué galería está la foto oficial.
- **Comparador.** Una métrica solo se compara si todos los vehículos elegidos tienen un valor medido **y** en la misma escala (`statsScale`). Si no, la tabla muestra la identificación documentada y explica por qué no hay comparación. El estado de la comparación va en la URL (`?v=a,b,c`). Hoy ninguna métrica es comparable.

---

## 6. Personajes

- **8 fichas:** Jason Duval, Lucia Caminos, Cal Hampton, Boobie Ike, Dre'Quan Priest, Real Dimez, Raul Bautista y Brian Heder. Cada una tiene retrato oficial con punto focal ajustado.
- **Relaciones:** 12 en total, solo las **documentadas**, cada una con su fuente (web oficial o tráiler).
  - Raul Bautista no tiene ninguna relación documentada, y la ficha lo dice.
  - El grafo de relaciones se eliminó: sugería conexiones que no estaban documentadas.
- **Galerías** con el material oficial de cada personaje (máximo 12 imágenes por ficha).

## 7. Secretos y descubrimientos

8 entradas, cada una con:

- imagen oficial;
- ubicación;
- cuadrícula cuando procede;
- fecha;
- verificación;
- nivel de spoilers;
- fuentes.

Por verificación hay 6 `official` y 2 `theory`: la inspiración en Bonnie y Clyde y el guiño de «Only in Leonida» a «Florida Man», marcadas como teoría. No hay ningún easter egg «encontrado en partida»: ninguno se ha verificado y no se ha inventado ninguno.

## 8. Noticias, guías y procedencia

- **8 noticias** (7 oficiales y 1 análisis) y **3 guías**, todas con imagen del registro y fuentes. La primera guía se muestra en grande y el resto en miniatura. Cada miniatura lleva su crédito.
- **Panel de procedencia** (`Sources.tsx`) en noticias, guías, personajes, garaje y secretos. Cada fuente muestra:
  - editor, fecha de publicación y fecha de consulta;
  - evidencia y licencia, cuando se conocen.

  Debajo:

  - verificación con su explicación;
  - firma «Redacción GTA6HUB» con el micrologo y fecha de revisión.

  Los campos vacíos no se muestran.
- **Editor del panel:**
  - fuentes como tarjetas con todos esos campos (la fecha de consulta se rellena con la de hoy);
  - lista de comprobación de procedencia;
  - selector de imagen agrupado del registro, que rechaza recursos excluidos o inexistentes.

## 9. Auditoría visual y segunda pasada de arte

Revisado en pantalla a **1440×900** y **375×812**:

- portada;
- mapa, también con enlace profundo y ficha abierta, y menú móvil sobre el mapa;
- personajes, garaje, secretos, noticias y guías (índice y ficha);
- comparador con 2 y 3 vehículos;
- entrar y crear cuenta;
- comunidad, herramientas, coleccionables y metodología;
- 404;
- imagen OG e iconos.

Problemas encontrados y corregidos:

| Problema | Corrección |
| --- | --- |
| El titular de portada tapaba las caras de la ilustración | Composición partida en escritorio y apilada en vertical; punto focal ajustado |
| La portada servía 1440 px para una imagen pintada a unos 1830 px | `sizes` corregido |
| Retrato de Jason mal recortado | Otra captura y punto focal por personaje (`portraitFocus`) |
| Imágenes repetidas en la portada | Galería y guías con imágenes distintas |
| Celda huérfana en el mosaico móvil | La sexta pieza ocupa dos columnas |
| Los marcadores tapaban los rótulos del póster | Pines con aguja y puntos compactos en zooms lejanos |
| La fuente de una relación desbordaba su tarjeta | Ajuste de línea |
| El sello de un secreto desbordaba | Ajuste de línea |
| Noticias y guías no mostraban la imagen del registro | Condición corregida |
| **El menú móvil quedaba debajo del mapa** (z-index de Leaflet) | `isolation: isolate` en el contenedor del mapa |
| **El comparador desbordaba en móvil** y ocultaba el segundo vehículo | Columna de etiquetas fija y estrecha; ancho mínimo según el número de vehículos. Sin scroll con 2; scroll horizontal con 3 |
| El contador del mapa («Lugares visitados 0/114») no cuadraba con Herramientas («0/103») | El mapa dice ahora «Regiones y lugares visitados»: suma las 11 regiones |
| La ilustración de acceso cargaba en diferido y con `sizes` de 100vw | Carga prioritaria y `sizes` real (55vw; casi nada en móvil, donde está oculta) |
| No existía `/favicon.ico` | ICO real con PNG de 16, 32 y 48 px, generado por `build-brand.mjs` |
| Imagen OG con negrita sintética y tracking negativo (espacios irregulares) | Peso y tracking normales. Sigue con Geist (sección 10) |

**No revisado en pantalla:**

- el panel de administración (`/admin`, editor de contenido con selector de imagen y tarjetas de fuentes): esta sesión no tuvo acceso a la contraseña de la cuenta de prueba, y no se creó otra;
- `/bienvenida`: requiere registrar una cuenta y no se creó ninguna en la base de datos de desarrollo.

Ambos compilan, y las rutas redirigen correctamente a `/entrar` sin sesión (comprobado: 307).

---

## 10. Limitaciones conocidas

1. **Derechos de imagen pendientes** (sección 3). Es la limitación principal para publicar.
2. **Mapa sin georreferenciar.** Posiciones relativas al póster; precisión aproximada o de zona.
3. **Leonida Keys** tiene la posición pendiente de verificar.
4. **Categorías del jugador vacías:** coleccionables, misiones, tiendas, etc.
5. **Vehículos sin imagen ni estadísticas.**
6. **`favicon-512.png` y `avatar-512.png` están ampliados** desde originales más pequeños.
7. **Imagen OG en Geist, no en Archivo.** Satori no lee WOFF2.
8. **Cambiar `SEED_VERSION` sobrescribe** las ediciones que el administrador haya hecho en las entradas sembradas (las crea la semilla y se identifican por tipo, `slug` e idioma). Antes de subir la versión, exporta o migra esas ediciones.
9. **La primera petición de cada tamaño de imagen es lenta:** sharp genera el derivado desde un original de hasta 5775×7900 y lo guarda en `data/media-cache/`. Las siguientes salen de caché. En producción conviene precalentar la caché o servir los derivados desde un CDN.
10. **Sin SVG de marca.** Solo hay PNG; no se han fabricado vectoriales falsos.
11. **Panel de administración y bienvenida** sin revisión visual en esta pasada (sección 9).
12. **No hay git en esta máquina:** no hay historial de cambios. Hay una copia de la base de datos anterior a la migración 2 en `data/hub-backup-pre-002.db`.

## 11. Verificación técnica

- `npx tsc --noEmit` → sin errores.
- `npx next build` (Next.js 16.4.6, Turbopack) → código de salida 0, sin avisos ni errores. 42 páginas generadas; `favicon.ico`, `icon.png`, `apple-icon.png` y el manifiesto incluidos en la salida.
- Base de datos: esquema v2 (`PRAGMA user_version = 2`), semilla v3.
- Rutas con `curl`:
  - `/favicon.ico`, `/icon.png`, `/apple-icon.png`, `/manifest.webmanifest`, `/og`, `/robots.txt` y `/sitemap.xml` → 200;
  - rutas protegidas → 307 a `/entrar`.

## 12. Próximos pasos (por prioridad)

1. **Decidir los derechos de imagen** (confirmación de Rockstar/Take-Two o despliegue con `OFFICIAL_MEDIA=off`).
2. **Revisar en pantalla el panel de administración y la bienvenida** con una cuenta real.
3. **Calibrar el mapa** con puntos de control tomados en partida, y añadir un modo de calibración en el panel: clic en el póster → posición normalizada + cuadrícula. Así se podrá subir la precisión a `exact` con evidencia.
4. **Verificar en partida** coleccionables, misiones y tiendas, con captura como evidencia, y publicarlos con `ingame`.
5. **Medir los vehículos** con un protocolo común (misma escala, `statsScale` y condiciones) para activar el comparador.
6. **Asociar imágenes a vehículos** solo cuando haya captura propia o una correspondencia demostrable con la galería oficial.
7. **Fuente de la imagen OG:** añadir un TTF estático de Archivo (OFL).
8. **Vectorizar la marca** (tarea del autor del logo) y regenerar los iconos a resolución nativa.
9. **Instalar git** y versionar el proyecto (excluyendo `data/*.db`, `data/media-cache/` y `.env.local`).
