# Auditoría del mapa de Leónida (5.0)

Fecha de revisión: 5 de diciembre de 2026. Las cifras salen de la base de datos tras aplicar la ampliación (`meta.map_additions = 5.0-1`), no de estimaciones.

## Resumen

| | Antes (3.0/4.0) | Ampliación 5.0 | Total |
| --- | ---: | ---: | ---: |
| Lugares documentados | 114 | 72 | 186 |
| Con marcador en el mapa | 114 | 57 | 171 |
| Sin posición publicada (solo en la lista) | 0 | 15 | 15 |

No hay porcentaje de cobertura. No existe una lista oficial completa de lugares de Leónida con la que comparar, así que cualquier porcentaje sería inventado.

## Procedencia

Todas las entradas tienen una fuente oficial de Rockstar Games.

| Fuente | Entradas que la citan |
| --- | ---: |
| Mapa oficial de Leónida (póster), galería oficial de GTA VI | 162 |
| Web oficial — Ediciones (contenido de la Ultimate Edition) | 13 |
| Web oficial — «Cosas de Leónida» (personajes y regiones) | 8 |
| Web oficial — «Only in Leonida» (personajes y regiones) | 6 |
| Web oficial — Pack Vintage Vice City | 3 |
| Web oficial — Galería del lanzamiento | 3 |
| Web oficial — Ventajas de GTA+ | 1 |

Una entrada puede citar varias fuentes. Las páginas de la web oficial se consultaron el 5 de diciembre de 2026 (`accessed` en cada fuente).

### Excluido a propósito

- **Mapas y bases de datos de la comunidad.** Se revisaron como pistas una recopilación de «lugares confirmados» (rockstarintel.com) y la base de lugares de heistatlas.com. No se ha copiado nada de ellas: su licencia no se pudo comprobar en origen. Si un lugar que citaban aparecía en una página de Rockstar, se añadió con esa página como fuente, nunca con la de terceros.
- **Lugares sin fuente primaria:** solo los citan webs de terceros.
- **Fusiones no documentadas.** La «Penitenciaría de Leónida» (web oficial, ficha de Lucía) y la «Leonida State Prison» (póster) son dos entradas relacionadas pero separadas, porque Rockstar no dice que sean el mismo sitio.

## Niveles de evidencia

Cinco niveles que no se mezclan (`EVIDENCE_META` en `src/lib/taxonomy.ts`). Cada lugar muestra el suyo en la ficha y se puede filtrar por nivel en el mapa.

| Nivel | Lugares |
| --- | ---: |
| Confirmado oficialmente | 185 |
| Identificado visualmente con evidencia | 0 |
| Identificación comunitaria bien fundamentada | 0 |
| Hipótesis | 0 |
| Sin verificar | 1 |

La entrada «sin verificar» es **Leonida Keys**. La región es oficial, pero su límite en el mapa está pendiente: el póster rotula los cayos uno a uno, no la región. Ya estaba en `pending` antes de 5.0 y no se ha cambiado.

El nivel se guarda en `data.evidence`. Si falta, se deduce de `verification`: official → oficial, ingame → visual, community → comunitaria, theory → hipótesis, pending → sin verificar.

## Precisión de la posición

| Precisión | Total | De la ampliación | Qué significa |
| --- | ---: | ---: | --- |
| Aproximada | 147 | 40 | Centro del rótulo o escudo impreso en el póster. No es una coordenada de juego |
| Zona | 24 | 17 | La fuente nombra un área: subdivisión de condado o barrio del que hereda la posición |
| Sin posición | 15 | 15 | Rockstar nombra el lugar, pero no dónde está |
| Exacta | 0 | 0 | Aún no hay coordenadas medidas en el juego |

### Lugares de la web oficial con posición de zona (heredada)

Cada uno hereda la posición del rótulo del barrio o la zona que nombra la fuente (`anchor` y `coordSource.inheritedFrom`). En la ficha consta como «Zona: … (hereda el rótulo de …)», y en el mapa el marcador es un anillo hueco:

- Stock 305 y Electric Fang Tattoo: Stockyard;
- Garaje Paradise: Watson Bay;
- Garaje de Shore Court: Ocean Beach;
- Garaje de Crosstown (GTA+): Crosstown;
- One-Eyed Willie's: Lake Leonida;
- Amarre del Shitzu Squalo: Washington Beach;
- Pesca en Gambit Bay: Gambit Bay;
- Caza, pesca y pistas de tierra: Mount Kalaga.

Las otras 8 entradas de zona de la ampliación son subdivisiones de condado rotuladas en el póster:

- East Lummox County y South West Lummox County;
- North Kelly County y South Kelly County;
- North Leonard County y South Leonard County;
- South Vice-Dale y West Vice-Dale County.

### Sin posición publicada (15)

Aparecen en la lista del mapa, en «Documentados, sin posición publicada», y en su ficha, pero no sobre el mapa:

- Almacén de los PTT Youngin$
- Astillero de Brian Heder
- Club de striptease de Boobie Ike
- Delights Cabaret
- Estudio de grabación de Boobie Ike
- Hotel Ocean View
- Only Raw Records
- Peluquería unisex Sara's
- Penitenciaría de Leónida
- Piso franco de Jason
- Rideout Customs
- Shore Drive
- Sucursal de Fleeca Bank
- Taller de Wyman
- The Rusty Anchor

## Categorías

| Categoría | Total | Nuevos en 5.0 |
| --- | ---: | ---: |
| Ciudades y localidades | 39 | 1 |
| Lugares de interés | 38 | 3 |
| Islas, cayos y otros | 30 | 0 |
| Mar, bahías, ríos y lagos (nueva) | 27 | 27 |
| Regiones y condados | 19 | 8 |
| Carreteras (nueva) | 11 | 11 |
| Garajes y talleres | 7 | 7 |
| Lugares de los personajes (nueva) | 6 | 6 |
| Tiendas | 3 | 3 |
| Bares, clubes y hoteles (nueva) | 3 | 3 |
| Actividades | 3 | 3 |

**Sin datos todavía:** coleccionables, gasolineras, misiones, restaurantes y secretos. No se rellenan con suposiciones. El mapa las muestra desactivadas, con «Sin datos», y la sección de método de `/mapa` las enumera.

Las 10 carreteras del póster son:

- interestatales: I-97, I-297, I-397 e I-404;
- rutas federales: US-35, US-82, US-183 y US-628;
- ruta estatal: SR-1A, con escudo de peaje;
- carretera comarcal: CR-62.

Cada una guarda todos sus escudos en `data.points`. El mapa los dibuja como puntos secundarios cuando se selecciona la carretera. La undécima entrada es Shore Drive, una calle citada por la web oficial y sin posición publicada.

**Región (`data.region`).** Solo se rellena cuando una fuente la documenta: 9 entradas. Las demás no la llevan. No se deduce a partir de la posición.

## Sistema de coordenadas

- **Formato guardado:** coordenadas normalizadas 0–1 sobre el póster oficial (`x`, `y` en `data`). Leaflet las proyecta con `CRS.Simple` sobre las teselas generadas a partir del póster.
- **Puntos 3.0/4.0 (114):** se leyeron sobre el póster de fondo de pantalla (`Leonida_Map_Poster.jpg`, 2805 × 3840 px) y se normalizaron con x = px / 2805, y = px / 3840 (`src/lib/seed/locations.ts`).
- **Puntos 5.0 del póster (48):** se leyeron sobre la versión imprimible (`Leonida_Map_Poster_Printable.jpg`, 5775 × 7900 px), con una revisión por cuadrantes y una retícula de 200 px. Se normalizaron con x = px / 5775, y = px / 7900. Los píxeles originales se conservan en `coordSource: { system: 'poster-5775x7900', px: [x, y] }`.
- **Puntos heredados (9):** `coordSource: { inheritedFrom: '<slug>' }` y `anchor`. Si se corrige la posición del barrio, conviene revisar también la del lugar que hereda.
- **Cuadrícula:** la impresa en el póster, columnas 1–9 y filas A–M (`gridFromNormalized`). Las dos versiones del póster comparten la cuadrícula.

### Problemas detectados

- **Dos resoluciones del mismo póster.** Factor 2,0588 en horizontal y 2,0573 en vertical. Las proporciones difieren un 0,07 %: como mucho unos 6 px sobre los 7900 del imprimible, menos que el tamaño de cualquier rótulo. Al estar todo normalizado, ambas series conviven sin transformación. No se ha corregido ningún punto antiguo.
- **Rótulo no es lugar.** Un rótulo de barrio marca dónde está impreso el nombre, no el centro del barrio. Por eso ningún punto es «exacto».
- **Lugares en el mismo punto.** Los que heredan la posición de un barrio coinciden con su rótulo; por ejemplo, Stockyard, Stock 305 y Electric Fang Tattoo. El mapa los agrupa con un anillo coral y, al pulsar, abre la lista «N lugares en este punto».

## Casos ambiguos

- **Penitenciaría de Leónida / Leonida State Prison:** separadas y enlazadas como «relacionadas», como se explica más arriba.
- **Only Raw Records / Estudio de grabación de Boobie Ike:** dos entradas, porque la web oficial los presenta por separado. Rockstar no dice si comparten local.
- **Piso franco de Jason / propiedad de Brian Heder:** la ficha dice expresamente que Rockstar no confirma que sean el mismo sitio.
- **Hotel Ocean View:** sale en una imagen oficial del Pack Vintage Vice City, pero sin calle ni barrio, así que queda sin posición.
- **Comercios que aparecen en capturas** (Delights Cabaret, Fleeca Bank): se ve el letrero, pero no hay ubicación; quedan sin posición.

## Interfaz del mapa

- Zoom y desplazamiento con ratón, teclado y gestos.
- Marcadores con forma distinta por tipo: región, ciudad, isla, agua, carretera, lugar de interés, personaje, negocio, actividad, coleccionable y secreto.
- Agrupación propia, sin dependencias: rejilla en píxeles según el zoom. El marcador seleccionado nunca se agrupa.
- Filtros:
  - por categoría (agrupadas en Geografía, Lugares e infraestructura, Negocios y Exploración);
  - por nivel de evidencia;
  - búsqueda por nombre, barrio, tipo o cuadrícula;
  - «ocultar visitados».
- Contador vivo, leyenda, lista de resultados y ficha con fuentes, revisión, personajes, relacionados, «en esta zona» y «cerca en el mapa».
- **Enlaces profundos:** `/mapa/<slug>`, más `?cat=`, `?nivel=` y `?q=`. El estado se conserva en la URL y el título de la pestaña sigue a la selección.
- **Móvil:** panel en hoja inferior, y ficha en la mitad baja con el lugar centrado en la franja visible.
- Cada lugar tiene además una página indexable (`/mapa/<slug>`) con el texto completo, los datos y las fuentes.

## Integridad de los datos

- La ampliación es **aditiva**:
  - categorías y entradas se insertan con `ON CONFLICT DO NOTHING`;
  - las descripciones de categoría solo cambian si conservan el texto sembrado original;
  - los datos de entradas existentes solo reciben claves que no tenían (`json_set` condicionado).
- **Se aplica una sola vez por versión.** Una entrada borrada desde el panel no reaparece.
- Sin cambio de `SEED_VERSION` (sigue en 3) y sin migración de esquema.
- El esquema de validación del panel (`src/lib/entry-schema.ts`) admite los campos nuevos: las 186 entradas validan sin perder claves al guardar.
- Copia previa de la base de datos real hecha con `VACUUM INTO` antes de cualquier cambio. No forma parte del repositorio.

## Pendiente

- **Comprobación en partida.** Es necesaria para subir de nivel cualquier posición: coordenadas exactas, tiendas, gasolineras, restaurantes, coleccionables y misiones.
- **Lugares sin posición.** Situar los 15 en cuanto Rockstar, o una captura propia, indique dónde están. Pasarían a «Identificado visualmente con evidencia» si la prueba es una captura de la redacción.
- **Leonida Keys:** definir su delimitación.
- **Datos de la comunidad:** pedir permiso, o comprobar la licencia, a los mapas comunitarios antes de incorporar nada. Se mostrarían con el nivel «Identificación comunitaria bien fundamentada», nunca como oficiales.
- **Revisión editorial de textos sembrados que siguen en la base de datos.** El campo `caseNumber` de los 8 secretos ya no se muestra en la web, pero sigue guardado. Se conserva: no se destruyen datos.
