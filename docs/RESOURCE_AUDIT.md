# Auditoría de recursos

> Documento **generado** por `scripts/write-resource-audit-doc.mjs` el 2026-12-05 a partir de `data/resource-audit.json`, `src/lib/assets/registry.json` y la base de datos. No se edita a mano: si cambian los recursos, vuelve a ejecutar `node scripts/audit-resources.mjs`, `node scripts/build-asset-registry.mjs` y este script.

## Método

1. **Recorrido recursivo** de todo el repositorio, excepto el código y los directorios generados (`node_modules`, `.next`, `src`, `data`, `public`, `scripts`, `docs`). Nada se movió, renombró ni sobrescribió.
2. **Medición de cada fichero** con sharp: formato, tamaño, resolución y canal alfa. En los PNG con alfa se comprueba además si la transparencia se usa de verdad (alfa de las esquinas y proporción de píxeles transparentes): un canal alfa presente pero opaco no se declara como transparente.
3. **SHA-256 de cada fichero** para detectar duplicados exactos.
4. **Clasificación** en el registro central (`src/lib/assets/registry.json`): identificador estable, categoría, tipo, procedencia, propietario, fuente, licencia, uso permitido, estado de revisión y crédito.
5. **Uso real**: un recurso cuenta como usado si su identificador aparece en el código o en el contenido de la base de datos, o si es el original del que salen derivados (marca y teselas del mapa).

## Resumen

| Dato | Valor |
| --- | --- |
| Ficheros auditados | 304 |
| Peso total | 430.6 MB (451.525.393 bytes) |
| Imágenes | 287 |
| Duplicados exactos (mismo SHA-256) | 0 |
| Recursos en el registro | 287 |
| Recursos usados en la web (directamente o mediante derivados) | 102 |
| Recursos excluidos | 19 |
| Recursos disponibles sin usar | 166 |

### Por carpeta

| Carpeta | Ficheros | Peso | Notas |
| --- | --- | --- | --- |
| `GTAVI_Artwork_Wallpapers/` | 146 | 316.3 MB | Material oficial de Rockstar Games (galería de prensa de GTA VI). |
| `GTAVI_Screenshots/` | 138 | 111.8 MB | Material oficial de Rockstar Games (galería de prensa de GTA VI). |
| `GTA_VI_HUB_RESOURCE_STARTER/` | 9 | 12.0 KB | Kit de arranque: documentación, esquemas JSON y tres CSV de ejemplo (una fila de ejemplo cada uno, sin datos reales del juego). |
| `LOGOS_GTA/` | 3 | 2.2 MB | Originales de la marca GTA6HUB (y una ilustración excluida). |
| `README.md` | 1 | 8.6 KB | Documentación del proyecto. |
| `recursos/` | 6 | 244 B | Seis ficheros de texto con una URL cada uno (uno vacío). Son referencias, no recursos. |
| `tsconfig.tsbuildinfo` | 1 | 164.6 KB | Caché de compilación de TypeScript (no es un recurso). |

### Por formato

| Extensión | Ficheros |
| --- | --- |
| `.jpg` | 284 |
| `.md` | 4 |
| `.txt` | 4 |
| `.csv` | 3 |
| `.png` | 3 |
| `.json` | 2 |
| `.html` | 1 |
| `.txt (2)` | 1 |
| `.txt (3)` | 1 |
| `.tsbuildinfo` | 1 |

### Registro: tipo, categoría, uso permitido y estado

| Tipo | Recursos |
| --- | --- |
| screenshot | 138 |
| artwork | 108 |
| postcard | 36 |
| brand-original | 3 |
| map | 2 |

| Categoría | Recursos |
| --- | --- |
| personajes | 113 |
| arte | 63 |
| lugares | 61 |
| postales | 36 |
| portadas | 9 |
| identidad | 3 |
| mapa | 2 |

| Uso permitido | Recursos |
| --- | --- |
| Editorial, condicionado a OFFICIAL_MEDIA | 266 |
| Excluido | 19 |
| Marca propia | 2 |

| Procedencia | Recursos |
| --- | --- |
| Oficial de Rockstar | 284 |
| Marca GTA6HUB | 2 |
| Desconocida | 1 |

| Estado de revisión | Recursos |
| --- | --- |
| Derechos pendientes | 266 |
| Excluido | 19 |
| Aprobado | 2 |

### Uso en la web

| Uso | Recursos |
| --- | --- |
| Disponible, sin usar | 166 |
| Web (contenido) | 54 |
| Web (código y contenido) | 36 |
| Excluido | 19 |
| Web (código) | 9 |
| Derivados de marca (scripts/build-brand.mjs) | 1 |
| Variantes secundarias (scripts/split-logo-sheet.mjs) | 1 |
| Teselas del mapa interactivo (scripts/build-map-tiles.mjs) | 1 |

## Permisos y decisiones

- **Material oficial de Rockstar Games (284 imágenes).** Descargado de la galería de prensa oficial (rockstargames.com/VI/media). La galería no publica una licencia explícita de redistribución para publicaciones digitales, así que todo este material está marcado `editorial-gated` / `pending-rights`. **Solo se muestra si `OFFICIAL_MEDIA=on`**; con `off` (valor por defecto de `.env.example`) la web oculta las imágenes y las teselas del mapa y muestra estados editoriales limpios. Antes de publicar en producción hay que confirmar el uso con Rockstar/Take-Two o aceptar el riesgo por escrito. Siempre se acredita «Imagen: Rockstar Games» y nunca se superpone la marca GTA6HUB sobre estas imágenes.
- **Excluidos (19).** Los 18 fondos «With_Logos» llevan logotipos de Rockstar/GTA VI impresos: no se usan como imagen editorial. `LOGOS_GTA/imagen_secundaria_chula.png` reproduce el estilo del logotipo «VI» de Rockstar y su autoría es desconocida: usarlo como marca propia induciría a confusión.
- **Marca GTA6HUB (2 originales).** `LOGOS_GTA/IMAGEN_PRINCIPAL.png` y `LOGOS_GTA/logos_secunadrios.png`, aportados por el propietario del proyecto. Intactos; los derivados están en `public/assets/brand/` (ver `docs/BRAND_ASSET_INVENTORY.md`).
- **Kit de arranque** (`GTA_VI_HUB_RESOURCE_STARTER/`). Sus CSV solo contienen una fila de ejemplo cada uno: no se importó ninguna como dato real. Sus esquemas inspiraron los esquemas zod de `src/lib/entry-schema.ts` (precisión de coordenadas, escala de estadísticas, procedencia).
- **Enlaces de `recursos/`.** GTABase prohíbe expresamente copiar o extraer su base de datos: no se ha extraído nada. Leonida Waypoint, GTA Rookie y Six Intel HQ no publican una licencia de reutilización compatible: se consideran referencias de investigación, no fuentes de importación. El enlace a la galería oficial de Rockstar es la fuente de las capturas ya presentes (no se volvió a descargar nada).

## Inventario completo

Columnas: ruta, formato, peso, resolución, alfa (`sí` solo si hay transparencia real), categoría, procedencia, uso en la web y licencia resumida.

| Ruta | Formato | Peso | Resolución | Alfa | Categoría | Procedencia | Uso | Licencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GTA_VI_HUB_RESOURCE_STARTER/CLAUDE_CODE_HANDOFF.md` | md | 1.5 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/data/asset_manifest.csv` | csv | 238 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/data/map_locations.csv` | csv | 266 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/data/vehicles.csv` | csv | 388 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/index.html` | html | 772 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/README.md` | md | 2.2 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/schemas/map-location.schema.json` | json | 1.7 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/schemas/vehicle.schema.json` | json | 2.2 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTA_VI_HUB_RESOURCE_STARTER/SOURCES.md` | md | 2.8 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_landscape.jpg` | jpeg | 2.0 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_phone.jpg` | jpeg | 1.8 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_portrait.jpg` | jpeg | 2.0 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_square.jpg` | jpeg | 1.3 MB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_tablet.jpg` | jpeg | 2.2 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Boobie_Ike/Boobie_Ike_ultrawide.jpg` | jpeg | 1.9 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_landscape.jpg` | jpeg | 2.2 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_phone.jpg` | jpeg | 2.0 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_square.jpg` | jpeg | 1.3 MB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_tablet.jpg` | jpeg | 2.8 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Brian_Heder/Brian_Heder_ultrawide.jpg` | jpeg | 2.5 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_landscape.jpg` | jpeg | 1.7 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_phone.jpg` | jpeg | 1.7 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_portrait.jpg` | jpeg | 1.7 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_square.jpg` | jpeg | 1.3 MB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_tablet.jpg` | jpeg | 2.3 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Cal_Hampton/Cal_Hampton_ultrawide.jpg` | jpeg | 1.7 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_landscape.jpg` | jpeg | 1.5 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_phone.jpg` | jpeg | 1.6 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_portrait.jpg` | jpeg | 1.4 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_square.jpg` | jpeg | 1006.9 KB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_tablet.jpg` | jpeg | 1.9 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/DreQuan_Priest/DreQuan_Priest_ultrawide.jpg` | jpeg | 1.7 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01_With_Logos/Jason_and_Lucia_01_With_Logos_landscape.jpg` | jpeg | 1.7 MB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01_With_Logos/Jason_and_Lucia_01_With_Logos_portrait.jpg` | jpeg | 1.5 MB | 2160×3840 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01_With_Logos/Jason_and_Lucia_01_With_Logos_square.jpg` | jpeg | 1.1 MB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_landscape.jpg` | jpeg | 1.8 MB | 3840×2160 | no | arte | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_phone.jpg` | jpeg | 1.6 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_portrait.jpg` | jpeg | 3.5 MB | 2160×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_square.jpg` | jpeg | 1.2 MB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_tablet.jpg` | jpeg | 2.2 MB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_01/Jason_and_Lucia_01_ultrawide.jpg` | jpeg | 4.3 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02_With_Logos/Jason_and_Lucia_02_With_Logos_landscape.jpg` | jpeg | 2.0 MB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02_With_Logos/Jason_and_Lucia_02_With_Logos_portrait.jpg` | jpeg | 1.7 MB | 2160×3840 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02_With_Logos/Jason_and_Lucia_02_With_Logos_square.jpg` | jpeg | 1.2 MB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_landscape.jpg` | jpeg | 2.1 MB | 3840×2160 | no | arte | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_phone_A.jpg` | jpeg | 1.6 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_phone_B.jpg` | jpeg | 1.6 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_square.jpg` | jpeg | 1.3 MB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_tablet.jpg` | jpeg | 2.4 MB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_02/Jason_and_Lucia_02_ultrawide.jpg` | jpeg | 2.2 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach_With_Logos/Jason_and_Lucia_Beach_With_Logos_landscape.jpg` | jpeg | 1.4 MB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach_With_Logos/Jason_and_Lucia_Beach_With_Logos_portrait.jpg` | jpeg | 537.8 KB | 1080×1920 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach_With_Logos/Jason_and_Lucia_Beach_With_Logos_square.jpg` | jpeg | 859.1 KB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_landscape.jpg` | jpeg | 1.3 MB | 3840×2160 | no | arte | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_phone.jpg` | jpeg | 846.8 KB | 2160×4800 | no | arte | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_portrait.jpg` | jpeg | 559.3 KB | 1080×1920 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_square.jpg` | jpeg | 968.4 KB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_tablet.jpg` | jpeg | 1001.0 KB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Beach/Jason_and_Lucia_Beach_ultrawide.jpg` | jpeg | 1.5 MB | 5120×2160 | no | arte | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load_With_Logos/Jason_Lucia_Lock_And_Load_With_Logos_landscape.jpg` | jpeg | 1.4 MB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load_With_Logos/Jason_Lucia_Lock_And_Load_With_Logos_portrait.jpg` | jpeg | 782.3 KB | 1080×1920 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load_With_Logos/Jason_Lucia_Lock_And_Load_With_Logos_square.jpg` | jpeg | 1021.7 KB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_landscape.jpg` | jpeg | 1.2 MB | 3840×2160 | no | arte | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_phone.jpg` | jpeg | 1.0 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_portrait.jpg` | jpeg | 782.5 KB | 1080×1920 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_square.jpg` | jpeg | 932.1 KB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_tablet.jpg` | jpeg | 1.4 MB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Lock_and_Load/Jason_Lucia_Lock_And_Load_ultrawide.jpg` | jpeg | 1.2 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery_With_Logo/Jason_and_Lucia_Robbery_With_Logo_landscape.jpg` | jpeg | 1.0 MB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery_With_Logo/Jason_and_Lucia_Robbery_With_Logo_portrait.jpg` | jpeg | 963.9 KB | 2160×3840 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery_With_Logo/Jason_and_Lucia_Robbery_With_Logo_square.jpg` | jpeg | 618.9 KB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_landscape.jpg` | jpeg | 1.6 MB | 3840×2160 | no | arte | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_phone.jpg` | jpeg | 3.8 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_portrait.jpg` | jpeg | 549.3 KB | 1080×1920 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_square.jpg` | jpeg | 1.0 MB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_tablet.jpg` | jpeg | 1.6 MB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Robbery/Jason_and_Lucia_Robbery_ultrawide.jpg` | jpeg | 1.6 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop_With_Logos/Jason_Lucia_Rooftop_With_Logos_landscape.jpg` | jpeg | 1023.6 KB | 3840×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop_With_Logos/Jason_Lucia_Rooftop_With_Logos_portrait.jpg` | jpeg | 1.3 MB | 2160×3840 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop_With_Logos/Jason_Lucia_Rooftop_With_Logos_square.jpg` | jpeg | 995.0 KB | 2160×2160 | no | arte | Oficial de Rockstar | Excluido | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_landscape.jpg` | jpeg | 1.8 MB | 3840×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_phone.jpg` | jpeg | 1.3 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_portrait.jpg` | jpeg | 1.2 MB | 2160×3840 | no | arte | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_square.jpg` | jpeg | 1.0 MB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_tablet.jpg` | jpeg | 927.1 KB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_and_Lucia_Rooftop/Jason_Lucia_Rooftop_ultrawide.jpg` | jpeg | 1.3 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_landscape.jpg` | jpeg | 1.6 MB | 3840×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_phone.jpg` | jpeg | 1.6 MB | 2160×4800 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_square.jpg` | jpeg | 1.1 MB | 2160×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_tablet.jpg` | jpeg | 2.0 MB | 3840×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Jason_Lucia_Motel/Jason_and_Lucia_Motel_ultrawide.jpg` | jpeg | 1.7 MB | 5120×2160 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Cover_Art_Poster_Printable.jpg` | jpeg | 31.2 MB | 5775×7900 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Cover_Art_Poster.jpg` | jpeg | 2.6 MB | 2805×3840 | no | arte | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Leonida_Map_Poster_Printable.jpg` | jpeg | 40.9 MB | 5775×7900 | no | mapa | Oficial de Rockstar | Teselas del mapa interactivo (scripts/build-map-tiles.mjs) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Leonida_Map_Poster.jpg` | jpeg | 2.1 MB | 2805×3840 | no | mapa | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_landscape.jpg` | jpeg | 2.5 MB | 3840×2160 | no | portadas | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_phone.jpg` | jpeg | 1.5 MB | 2160×4800 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_portrait.jpg` | jpeg | 890.0 KB | 1080×1920 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_square.jpg` | jpeg | 1.6 MB | 2160×2160 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_tablet.jpg` | jpeg | 1.6 MB | 3840×3840 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Official_Cover_Art/Official_Cover_Art_ultrawide.jpg` | jpeg | 1.9 MB | 5120×2160 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_landscape.jpg` | jpeg | 1.9 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_phone.jpg` | jpeg | 1.5 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_portrait.jpg` | jpeg | 1.4 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_square.jpg` | jpeg | 1.2 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_tablet.jpg` | jpeg | 2.2 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Ambrosia/Ambrosia_Postcard_ultrawide.jpg` | jpeg | 2.2 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_landscape.jpg` | jpeg | 2.3 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_phone.jpg` | jpeg | 1.9 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_square.jpg` | jpeg | 1.4 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_tablet.jpg` | jpeg | 2.7 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Grassrivers/Grassrivers_Postcard_ultrawide.jpg` | jpeg | 2.6 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_landscape.jpg` | jpeg | 2.4 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_phone.jpg` | jpeg | 2.0 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_square.jpg` | jpeg | 1.5 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_tablet.jpg` | jpeg | 2.8 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Leonida_Keys/Leonida_Keys_Postcard_ultrawide.jpg` | jpeg | 2.7 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_landscape.jpg` | jpeg | 2.3 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_phone.jpg` | jpeg | 1.9 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_portrait.jpg` | jpeg | 1.8 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_square.jpg` | jpeg | 1.4 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_tablet.jpg` | jpeg | 2.8 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Mount_Kalaga_National_Park/Mount_Kalaga_National_Park_Postcard_ultrawide.jpg` | jpeg | 2.7 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_landscape.jpg` | jpeg | 1.7 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_phone.jpg` | jpeg | 1.5 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_portrait.jpg` | jpeg | 1.4 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_square.jpg` | jpeg | 1.1 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_tablet.jpg` | jpeg | 2.1 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Port_Gellhorn/Port_Gellhorn_Postcard_ultrawide.jpg` | jpeg | 2.0 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_landscape.jpg` | jpeg | 2.1 MB | 3840×2160 | no | postales | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_phone.jpg` | jpeg | 1.5 MB | 2160×4800 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_portrait.jpg` | jpeg | 1.5 MB | 2160×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_square.jpg` | jpeg | 1.3 MB | 2160×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_tablet.jpg` | jpeg | 2.2 MB | 3840×3840 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Postcards/Vice_City/Vice_City_Postcard_ultrawide.jpg` | jpeg | 2.3 MB | 5120×2160 | no | postales | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_landscape.jpg` | jpeg | 2.0 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_phone.jpg` | jpeg | 1.3 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_portrait.jpg` | jpeg | 1.4 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_square.jpg` | jpeg | 1.1 MB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_tablet.jpg` | jpeg | 2.0 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Raul_Bautista/Raul_Bautista_ultrawide.jpg` | jpeg | 2.2 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_landscape.jpg` | jpeg | 2.0 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_phone.jpg` | jpeg | 1.8 MB | 2160×4800 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_portrait.jpg` | jpeg | 1.9 MB | 2160×3840 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_square.jpg` | jpeg | 1.1 MB | 2160×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_tablet.jpg` | jpeg | 2.2 MB | 3840×3840 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/Real_Dimez/Real_Dimez_ultrawide.jpg` | jpeg | 2.2 MB | 5120×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/The_Album_Cover_Art/The_Album_Cover_Art_landscape.jpg` | jpeg | 3.3 MB | 3840×2160 | no | portadas | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/The_Album_Cover_Art/The_Album_Cover_Art_portrait.jpg` | jpeg | 1.1 MB | 1080×1920 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Artwork_Wallpapers/The_Album_Cover_Art/The_Album_Cover_Art_square.jpg` | jpeg | 2.0 MB | 2160×2160 | no | portadas | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Boobie Ike/Boobie_Ike_01.jpg` | jpeg | 1.5 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Boobie Ike/Boobie_Ike_02.jpg` | jpeg | 632.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Boobie Ike/Boobie_Ike_03.jpg` | jpeg | 406.1 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Boobie Ike/Boobie_Ike_04.jpg` | jpeg | 865.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Brian Heder/Brian_Heder_01.jpg` | jpeg | 344.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Brian Heder/Brian_Heder_02.jpg` | jpeg | 440.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Brian Heder/Brian_Heder_03.jpg` | jpeg | 447.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Brian Heder/Brian_Heder_04.jpg` | jpeg | 635.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Cal Hampton/Cal_Hampton_01.jpg` | jpeg | 524.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Cal Hampton/Cal_Hampton_02.jpg` | jpeg | 620.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Cal Hampton/Cal_Hampton_03.jpg` | jpeg | 594.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Cal Hampton/Cal_Hampton_04.jpg` | jpeg | 400.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/DreQuan Priest/DreQuan_Priest_01.jpg` | jpeg | 734.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/DreQuan Priest/DreQuan_Priest_02.jpg` | jpeg | 344.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/DreQuan Priest/DreQuan_Priest_03.jpg` | jpeg | 222.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/DreQuan Priest/DreQuan_Priest_04.jpg` | jpeg | 614.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_01.jpg` | jpeg | 920.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_02.jpg` | jpeg | 886.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_03.jpg` | jpeg | 866.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_04.jpg` | jpeg | 943.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_05.jpg` | jpeg | 739.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_06.jpg` | jpeg | 877.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_07.jpg` | jpeg | 889.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_08.jpg` | jpeg | 817.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_09.jpg` | jpeg | 862.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_10.jpg` | jpeg | 862.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_11.jpg` | jpeg | 937.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_12.jpg` | jpeg | 826.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_13.jpg` | jpeg | 856.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_14.jpg` | jpeg | 993.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_15.jpg` | jpeg | 1003.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_16.jpg` | jpeg | 1.1 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_17.jpg` | jpeg | 970.1 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_18.jpg` | jpeg | 1.4 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_19.jpg` | jpeg | 996.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason and Lucia/Jason_and_Lucia_20.jpg` | jpeg | 1.3 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_01.jpg` | jpeg | 429.1 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_02.jpg` | jpeg | 375.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_03.jpg` | jpeg | 362.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_04.jpg` | jpeg | 509.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_05.jpg` | jpeg | 400.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_06.jpg` | jpeg | 479.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_07.jpg` | jpeg | 917.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_08.jpg` | jpeg | 807.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_09.jpg` | jpeg | 870.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_10.jpg` | jpeg | 904.4 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_11.jpg` | jpeg | 770.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_12.jpg` | jpeg | 699.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_13.jpg` | jpeg | 823.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_14.jpg` | jpeg | 772.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_15.jpg` | jpeg | 1000.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_16.jpg` | jpeg | 934.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_17.jpg` | jpeg | 1.0 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_18.jpg` | jpeg | 1.0 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Jason Duval/Jason_Duval_19.jpg` | jpeg | 967.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_01.jpg` | jpeg | 294.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_02.jpg` | jpeg | 622.2 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_03.jpg` | jpeg | 443.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_04.jpg` | jpeg | 273.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_05.jpg` | jpeg | 408.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_06.jpg` | jpeg | 460.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_07.jpg` | jpeg | 891.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_08.jpg` | jpeg | 856.4 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_09.jpg` | jpeg | 877.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_10.jpg` | jpeg | 832.4 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_11.jpg` | jpeg | 1.3 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_12.jpg` | jpeg | 786.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_13.jpg` | jpeg | 881.7 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Lucia Caminos/Lucia_Caminos_14.jpg` | jpeg | 1.2 MB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Raul Bautista/Raul_Bautista_01.jpg` | jpeg | 259.9 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Raul Bautista/Raul_Bautista_02.jpg` | jpeg | 488.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Raul Bautista/Raul_Bautista_03.jpg` | jpeg | 485.6 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Raul Bautista/Raul_Bautista_04.jpg` | jpeg | 385.5 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Real Dimez/Real_Dimez_01.jpg` | jpeg | 681.3 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Real Dimez/Real_Dimez_02.jpg` | jpeg | 618.0 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Real Dimez/Real_Dimez_03.jpg` | jpeg | 497.8 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/People/Real Dimez/Real_Dimez_04.jpg` | jpeg | 626.1 KB | 3840×2160 | no | personajes | Oficial de Rockstar | Web (contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_01.jpg` | jpeg | 698.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_02.jpg` | jpeg | 469.6 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_03.jpg` | jpeg | 618.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_04.jpg` | jpeg | 1.0 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_05.jpg` | jpeg | 745.2 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Ambrosia/Ambrosia_06.jpg` | jpeg | 877.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_01.jpg` | jpeg | 841.2 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_02.jpg` | jpeg | 839.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_03.jpg` | jpeg | 863.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_04.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_05.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_06.jpg` | jpeg | 881.8 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_07.jpg` | jpeg | 791.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Grassrivers/Grassrivers_08.jpg` | jpeg | 514.9 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_01.jpg` | jpeg | 827.1 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_02.jpg` | jpeg | 1.1 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_03.jpg` | jpeg | 1.1 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_04.jpg` | jpeg | 579.1 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_05.jpg` | jpeg | 870.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_06.jpg` | jpeg | 887.7 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Leonida Keys/Leonida_Keys_07.jpg` | jpeg | 928.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_01.jpg` | jpeg | 938.6 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_02.jpg` | jpeg | 326.0 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_03.jpg` | jpeg | 952.8 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_04.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_05.jpg` | jpeg | 841.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Mount Kalaga National Park/Mount_Kalaga_National_Park_06.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_01.jpg` | jpeg | 810.2 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_02.jpg` | jpeg | 558.8 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_03.jpg` | jpeg | 349.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_04.jpg` | jpeg | 1.0 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_05.jpg` | jpeg | 635.2 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_06.jpg` | jpeg | 863.0 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Port Gellhorn/Port_Gellhorn_07.jpg` | jpeg | 776.0 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_01.jpg` | jpeg | 480.6 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_02.jpg` | jpeg | 515.8 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_03.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_04.jpg` | jpeg | 719.8 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_05.jpg` | jpeg | 548.1 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_06.jpg` | jpeg | 633.9 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_07.jpg` | jpeg | 516.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_08.jpg` | jpeg | 736.3 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_09.jpg` | jpeg | 916.6 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_10.jpg` | jpeg | 857.7 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_11.jpg` | jpeg | 873.4 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_12.jpg` | jpeg | 924.7 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_13.jpg` | jpeg | 1.2 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_14.jpg` | jpeg | 1.1 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_15.jpg` | jpeg | 907.9 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_16.jpg` | jpeg | 1.1 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_17.jpg` | jpeg | 1.5 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_18.jpg` | jpeg | 1.0 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_19.jpg` | jpeg | 1.3 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_20.jpg` | jpeg | 950.5 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_21.jpg` | jpeg | 903.3 KB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_22.jpg` | jpeg | 1.6 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_23.jpg` | jpeg | 1.5 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_24.jpg` | jpeg | 1.4 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_25.jpg` | jpeg | 1.4 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_26.jpg` | jpeg | 3.0 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Disponible, sin usar | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `GTAVI_Screenshots/Places/Vice City/Vice_City_27.jpg` | jpeg | 1.1 MB | 3840×2160 | no | lugares | Oficial de Rockstar | Web (código y contenido) | © Rockstar Games / Take-Two; sin licencia explícita de redistribución |
| `LOGOS_GTA/IMAGEN_PRINCIPAL.png` | png | 794.2 KB | 1672×941 | sí | identidad | Marca GTA6HUB | Derivados de marca (scripts/build-brand.mjs) | Marca GTA6HUB (propietario del proyecto) |
| `LOGOS_GTA/imagen_secundaria_chula.png` | png | 752.5 KB | 3840×2160 | no | identidad | Desconocida | Excluido | Autoría desconocida |
| `LOGOS_GTA/logos_secunadrios.png` | png | 746.6 KB | 1536×1024 | sí | identidad | Marca GTA6HUB | Variantes secundarias (scripts/split-logo-sheet.mjs) | Marca GTA6HUB (propietario del proyecto) |
| `README.md` | md | 8.6 KB | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT (Copiar 2).txt` | txt | 46 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT (Copiar 3).txt` | txt | 27 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT (Copiar).txt` | txt | 38 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT.txt` | txt | 82 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT.txt (2)` | txt (2) | 0 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `recursos/TXT.txt (3)` | txt (3) | 51 B | — | — | documento | Proyecto | Referencia / documentación | — |
| `tsconfig.tsbuildinfo` | tsbuildinfo | 164.6 KB | — | — | documento | Proyecto | Referencia / documentación | — |
