# Guía de marca GTA6HUB

Versión 1.0 · 2026-12-05. Esta guía describe cómo usar la identidad **que ya existe** (los logos aportados en `LOGOS_GTA/`). No redibuja ni reinterpreta el logo principal. Inventario técnico de cada fichero: [`BRAND_ASSET_INVENTORY.md`](BRAND_ASSET_INVENTORY.md).

## 1. Principios

1. **El logo principal manda.** `IMAGEN_PRINCIPAL.png` es la identidad. Las variantes secundarias tienen un papel concreto (cabecera, pie, iconos…) y no lo sustituyen donde procede el principal.
2. **Proporción intocable.** Ningún logo se estira, deforma, rota, recolorea ni recompone. En código, `BrandLogo` fija la altura y calcula el ancho con la proporción original.
3. **Ni aleatorio ni decorativo.** Cada variante tiene asignados sus usos (tabla 3). No se usa una variante «porque queda bien» fuera de ellos.
4. **La marca no se impone sobre el material oficial.** Jamás se coloca el logo ni la marca de agua sobre capturas o ilustraciones de Rockstar Games.
5. **Independencia visible.** GTA6HUB es una publicación independiente. Ningún elemento debe sugerir que es un producto oficial de Rockstar Games o Take-Two.

## 2. Sistema de logos

| Variante | Proporción | Altura mínima en pantalla | Uso previsto |
| --- | --- | --- | --- |
| **Principal** | 1,80 : 1 | 72 px | Identidad principal: bienvenida, acceso sin ilustración, portada social, piezas de presentación |
| Vertical | 2,11 : 1 | 56 px | Pie de página, composiciones editoriales |
| Horizontal | 3,43 : 1 | 22 px | Cabecera, navegación, cabeceras de contenido, Open Graph |
| Compacto | 1,73 : 1 | 40 px | Bloques pequeños, panel de administración |
| Isotipo «6» | 0,88 : 1 | 20 px | Favicon, 404, indicadores, aplicación web |
| Avatar | 1,01 : 1 | 32 px | Perfiles sociales, comunidad, icono de iOS |
| Monocromo apilado (blanco / negro) | 1,72 : 1 | 40 px | Impresos o contextos donde el color no procede |
| Monocromo horizontal (blanco / negro) | 3,61 : 1 | 18 px | Créditos, firmas, superficies claras |
| Micrologo (blanco / negro) | 0,98 : 1 | 14 px | Firma de la redacción, atribuciones, espacios mínimos |
| Marca de agua (clara / oscura) | 1,72 : 1 | 40 px | Solo material propio (gráficos, capturas propias verificadas) |

Las alturas mínimas viven en `BRAND_VARIANTS.minHeight` (`src/lib/brand.ts`). `BrandLogo` las aplica aunque se pida una altura menor.

### Elegir variante

- ¿Hay espacio y es un momento de marca (portada, bienvenida, presentación)? → **Principal**.
- ¿Barra de navegación o cualquier franja baja? → **Horizontal**.
- ¿Pie de página o un bloque cuadrado mediano? → **Vertical** o **Compacto**.
- ¿Menos de 40 px de alto o un hueco cuadrado? → **Isotipo** (o **Avatar** si es un perfil).
- ¿Una firma junto a texto pequeño? → **Micrologo**.
- ¿Superficie clara (papel #f4f0ea)? → versión **negra** del monocromo o del micrologo (`surface="light"`). Las variantes a color están pensadas para fondo oscuro, que es donde se aprobaron.

## 3. Área de respeto y tamaño

- **Área de respeto:** alrededor del logo, un margen libre igual a la **altura de la «a» minúscula** del logotipo (aprox. un 25 % de la altura total del logo horizontal). Ningún texto, borde ni imagen entra en ese margen.
- **Fondo:** carbón (#0a0b0e), noche (#0f0d1c) o un fondo oscuro liso. Sobre fotografía solo se admite el monocromo blanco con suficiente contraste, y nunca sobre material de Rockstar.
- **Tamaño mínimo:** la tabla de arriba. Por debajo, se cambia de variante; no se reduce más.
- **Favicon:** el isotipo a 16, 32 y 48 px (`favicon.ico`) y 192 px (`icon.png`). La versión de 512 px está ampliada y solo existe para el manifiesto PWA.

## 4. Paleta

Colores extraídos del logo principal (degradado del «6», contorno y palmeras). Los neutros son los de la interfaz. Contraste calculado con la fórmula WCAG 2.x.

### Colores de marca

| Token | HEX | Contraste sobre carbón #0a0b0e | Sobre papel #f4f0ea | Uso |
| --- | --- | --- | --- | --- |
| `--c-magenta` | `#F114CC` | 5,4 : 1 | 3,2 : 1 | Color principal: acentos, estados activos, cifras destacadas sobre negro |
| `--c-pink` | `#F733B1` | 5,7 : 1 | 3,1 : 1 | Secundario: degradados y detalles |
| `--c-violet` | `#AE1DE7` | 3,9 : 1 | 4,5 : 1 | Secundario: inicio del degradado de marca |
| `--c-blue` | `#52A1FA` | 7,3 : 1 | 2,4 : 1 | Contorno cian del logo: datos, «confirmado oficialmente» |
| `--c-coral` | `#FB6E8E` | 7,2 : 1 | 2,4 : 1 | Avisos, spoilers, teorías |
| `--c-orange` | `#FC9278` | 8,9 : 1 | 1,9 : 1 | Atardecer: final del degradado |
| `--c-peach` | `#FCAE85` | 10,8 : 1 | 1,6 : 1 | El tono más cálido del logo (no hay amarillo puro) |

### Variantes accesibles (para texto y botones)

| Token | HEX | Contraste | Uso |
| --- | --- | --- | --- |
| `--c-magenta-deep` | `#C20FA4` | blanco encima: 5,3 : 1 | Fondo de botón principal |
| `--c-magenta-ink` | `#A90C8F` | sobre papel: 5,9 : 1 | Magenta como texto sobre papel |
| `--c-violet-light` | `#C77DF3` | sobre carbón: 7,2 : 1 | Violeta como texto sobre negro |
| `--c-violet-ink` | `#8E1BC4` | sobre papel: 6,0 : 1 | Violeta como texto sobre papel |
| `--c-blue-ink` | `#1A5FB8` | sobre papel: 5,5 : 1 | Azul como texto sobre papel |
| `--c-coral-ink` | `#B4245C` | sobre papel: 5,5 : 1 | Coral como texto sobre papel |
| `--c-peach-ink` | `#8F4513` | sobre papel: 6,1 : 1 | Melocotón como texto sobre papel |

### Neutros

| Token | HEX | Uso |
| --- | --- | --- |
| `--c-carbon` | `#0A0B0E` | Fondo principal (blanco encima: 19,3 : 1) |
| `--c-carbon-2` | `#121319` | Superficies elevadas |
| `--c-night` | `#0F0D1C` | Bandas de marca (negro violáceo) |
| `--c-paper` | `#F4F0EA` | Superficies de lectura (carbón encima: 17,3 : 1) |
| `--c-white` | `#FDFDFD` | Blanco del logotipo |
| `--c-steel` | `#4A4C58` | Líneas y elementos inactivos |

**Línea de marca** (`--brand-line`): `linear-gradient(90deg, #AE1DE7, #F114CC 45%, #F733B1 70%, #FC9278)`. Filetes, subrayados de sección y titulares en cursiva de la portada.

**Reglas de color:**

- Sobre papel, magenta, rosa, coral, naranja, melocotón y azul **no** se usan como texto (no llegan a 4,5 : 1): se usan sus variantes `-ink`.
- El blanco sobre magenta puro no llega a 4,5 : 1: los botones usan `--c-magenta-deep`.
- Los colores de verificación (oficial = azul, en el juego = melocotón, comunidad = violeta, teoría = coral, pendiente = gris cálido) se reservan para esas etiquetas.

## 5. Tipografía

Tres familias con licencia SIL Open Font License. `next/font` las sirve desde el propio dominio, sin peticiones a Google desde el navegador.

| Familia | Papel | Pesos | Notas |
| --- | --- | --- | --- |
| **Archivo** | Titulares, cifras grandes, nombres | Variable (peso y anchura) | Se usa con `font-stretch` 108–112 % para el tono condensado-ancho de portada |
| **IBM Plex Sans** | Texto, interfaz, cursivas editoriales | 400, 500, 600, 700, cursiva | La cursiva aparece en los titulares suaves de portada, con la línea de marca como relleno |
| **IBM Plex Mono** | Etiquetas, metadatos, datos, fechas | 400, 500, 600 | Mayúsculas con tracking 0,08–0,14 em para etiquetas |

La tipografía del logotipo forma parte de la imagen. **No** se imita con fuentes en titulares.

## 6. Usos incorrectos

- ✗ Estirar, comprimir, inclinar o rotar cualquier logo.
- ✗ Cambiar los colores del degradado, añadir sombras, contornos, brillos o efectos.
- ✗ Recomponer el logo: separar «gta», «6» y «hub», moverlos o cambiar su escala relativa.
- ✗ Sustituir el logo principal por una variante secundaria en un momento de marca principal.
- ✗ Alternar variantes al azar en una misma página o usarlas como decoración de fondo.
- ✗ Poner el logo o la marca de agua sobre capturas o ilustraciones de Rockstar Games.
- ✗ Usar la ilustración «VI» excluida (`imagen_secundaria_chula.png`) o los fondos oficiales «With_Logos» como imagen de marca.
- ✗ Envolver un PNG en un `<svg>` y presentarlo como vectorial.
- ✗ Usar el logo por debajo de su altura mínima.
- ✗ Colocar las variantes a color sobre fondos claros o fotografías con poco contraste.

## 7. Implementación técnica

- **Registro único:** `src/lib/brand.ts` (rutas, proporciones, alturas mínimas y usos).
- **Componente:** `BrandLogo` en `src/components/brand/BrandLogo.tsx`:
  - `variant` y `height` en px; el ancho se calcula;
  - `surface="light"` elige la versión negra cuando existe;
  - `decorative` cuando el texto cercano ya nombra la marca.
- **Formatos:** WebP con alfa para la web; PNG con alfa como máster de cada derivado.
- **Regenerar derivados:** `node scripts/split-logo-sheet.mjs && node scripts/build-brand.mjs`.

## 8. Nota sobre marcas

«GTA», «Grand Theft Auto», «Rockstar Games» y los nombres y logotipos asociados son marcas de Take-Two Interactive Software, Inc. GTA6HUB es una publicación independiente sin relación con Rockstar Games ni Take-Two. El nombre «GTA6HUB» y su logo hacen referencia descriptiva al juego del que trata la publicación. Antes de un lanzamiento comercial conviene una revisión jurídica del nombre y del isotipo «6» (palmeras y degradado de atardecer), porque evocan la estética de la marca del juego.
