# Inventario de recursos de marca GTA6HUB

Fecha: 2026-12-05. Medidas tomadas con sharp sobre los ficheros reales: resolución, peso y transparencia. «Transparencia real» significa que más del 1 % de los píxeles tiene alfa < 10. Un canal alfa presente pero opaco se indica como «canal opaco».

## Originales (intactos)

| Fichero | Resolución | Transparencia | Peso | Qué es |
| --- | --- | --- | --- | --- |
| `LOGOS_GTA/IMAGEN_PRINCIPAL.png` | 1672×941 | sí | 794 KB | **Logo principal** de GTA6HUB. |
| `LOGOS_GTA/logos_secunadrios.png` | 1536×1024 | sí | 747 KB | Lámina con 8 variantes secundarias. |
| `LOGOS_GTA/imagen_secundaria_chula.png` | 3840×2160 | no | 753 KB | Ilustración con estilo del logotipo «VI» de Rockstar. **Excluida**: no es una variante de GTA6HUB y su autoría es desconocida. |

Ningún original se ha movido, renombrado ni modificado. Los derivados se pueden regenerar en cualquier momento:

```bash
node scripts/split-logo-sheet.mjs   # separa la lámina en 8 variantes
node scripts/build-brand.mjs        # logo principal, monocromas negras, marcas de agua, iconos, portada social
```

Al regenerar, el resultado es idéntico byte a byte (comprobado con MD5 el 2026-12-05).

## Cómo se separó la lámina

`scripts/split-logo-sheet.mjs` no recorta «a ojo». Detecta cada diseño por **componentes conexas del canal alfa** (rejilla de 4 px, umbral alfa 40 para ignorar el halo casi invisible) y fusiona los brillos cercanos. Después recorta cada diseño con 10 px de margen de seguridad. Si no detecta exactamente 8 variantes, se detiene sin exportar nada. Las variantes no se reescalan ni se deforman: conservan los píxeles y la proporción de la lámina.

| Posición en la lámina | Variante | Carpeta |
| --- | --- | --- |
| 1 | `logo-vertical` | `logos/` |
| 2 | `logo-horizontal` | `logos/` |
| 3 | `avatar` | `social/` |
| 4 | `isotype` | `symbols/` |
| 5 | `logo-compact` | `logos/` |
| 6 | `logo-monochrome-stacked` | `logos/` |
| 7 | `logo-monochrome-horizontal` | `logos/` |
| 8 | `micro-logo` | `symbols/` |

## Derivados en `public/assets/brand/`

| Fichero | Resolución | Transparencia | Peso | Origen |
| --- | --- | --- | --- | --- |
| `logos/logo-primary.png` | 1379×765 | sí (23 %) | 926.5 KB | IMAGEN_PRINCIPAL recortado a su contenido (sin reescalar) |
| `logos/logo-primary.webp` | 1379×765 | sí (23 %) | 95.7 KB | Ídem, WebP |
| `logos/logo-primary-960.webp` | 960×533 | sí (23 %) | 54.1 KB | Ídem, reducido para la web |
| `logos/logo-vertical.png` / `.webp` | 608×288 | sí (20 %) | 211.0 / 36.6 KB | Lámina, posición 1 |
| `logos/logo-horizontal.png` / `.webp` | 672×196 | sí (34 %) | 133.7 / 28.4 KB | Lámina, posición 2 |
| `logos/logo-compact.png` / `.webp` | 352×204 | sí (29 %) | 95.1 / 20.4 KB | Lámina, posición 5 |
| `logos/logo-monochrome-stacked.png` / `.webp` | 324×188 | sí (34 %) | 61.0 / 16.8 KB | Lámina, posición 6 (blanco) |
| `logos/logo-monochrome-stacked-black.png` / `.webp` | 324×188 | sí (34 %) | 61.2 / 16.8 KB | Inversión de color de la anterior; alfa intacto |
| `logos/logo-monochrome-horizontal.png` / `.webp` | 548×152 | sí (39 %) | 71.8 / 19.9 KB | Lámina, posición 7 (blanco) |
| `logos/logo-monochrome-horizontal-black.png` / `.webp` | 548×152 | sí (39 %) | 72.0 / 20.0 KB | Inversión de color de la anterior |
| `symbols/isotype.png` / `.webp` | 232×264 | sí (28 %) | 109.3 / 20.4 KB | Lámina, posición 4 |
| `symbols/micro-logo.png` / `.webp` | 184×188 | sí (36 %) | 32.3 / 10.4 KB | Lámina, posición 8 |
| `symbols/micro-logo-black.png` | 184×188 | sí (36 %) | 33.3 KB | Inversión de color del micrologo |
| `symbols/favicon-32.png` | 32×32 | sí | 2.3 KB | Isotipo centrado en un cuadrado transparente |
| `symbols/favicon-48.png` | 48×48 | sí | 4.7 KB | Ídem |
| `symbols/favicon-192.png` | 192×192 | sí | 55.2 KB | Ídem (mayor tamaño **sin ampliar**) |
| `symbols/favicon-512.png` | 512×512 | sí | 304.0 KB | Ídem. **Ampliado** desde 232×264: existe solo porque el manifiesto PWA pide 512 px |
| `social/avatar.png` / `.webp` | 304×300 | sí (17 %) | 173.2 / 29.7 KB | Lámina, posición 3 |
| `social/avatar-512.png` | 512×512 | canal opaco | 360.6 KB | Avatar sobre carbón #0a0b0e. **Ampliado** desde 304×300 |
| `social/social-cover.png` | 1200×630 | canal opaco | 318.0 KB | Logo principal centrado sobre carbón (Open Graph de reserva) |
| `watermarks/watermark-light.png` | 324×188 | sí (35 %) | 57.8 KB | Monocromo blanco al 28 % de opacidad |
| `watermarks/watermark-dark.png` | 324×188 | sí (35 %) | 58.1 KB | Monocromo negro al 28 % de opacidad |

`public/assets/brand/elements/` existe pero está vacía. La lámina no contiene elementos gráficos sueltos (texturas, patrones), así que no se ha inventado ninguno.

### Iconos de la aplicación (`src/app/`)

| Fichero | Resolución | Transparencia | Peso | Notas |
| --- | --- | --- | --- | --- |
| `favicon.ico` | 16, 32 y 48 px | sí | 7.9 KB | ICO real con tres PNG dentro (no es un PNG renombrado) |
| `icon.png` | 192×192 | sí | 55.2 KB | Copia de `favicon-192.png` |
| `apple-icon.png` | 180×180 | canal opaco | 51.6 KB | Avatar sobre carbón: iOS no admite iconos transparentes |

### Lo que **no** existe

- **No hay SVG.** Los originales son PNG rasterizados. Envolver un PNG en un `<svg>` sería un SVG falso, así que no se ha hecho. Para tener vectores habría que redibujar el logo, y esa tarea corresponde al autor de la marca.
- **No hay versión monocroma del logo principal** ni versiones del logo principal para fondo claro: la lámina solo trae monocromas de la composición apilada y la horizontal.
- **No hay archivo de tipografía del logotipo**: las letras del logo forman parte de la imagen.

## Dónde se usa cada variante

Todas las rutas pasan por el registro `src/lib/brand.ts` y el componente `BrandLogo`; ningún componente escribe una ruta a mano. El componente fija la altura, calcula el ancho con la proporción original y nunca baja de la altura mínima de la variante.

| Variante (`BrandLogo variant`) | Fichero servido | Dónde |
| --- | --- | --- |
| `horizontal` | `logo-horizontal.webp` | Cabecera (`Header.tsx`), cabecera del formulario de acceso (`AuthLayout.tsx`) |
| `primary` | `logo-primary-960.webp` | Bienvenida (`bienvenida/page.tsx`); acceso sin ilustración publicable (`AuthLayout.tsx`) |
| `vertical` | `logo-vertical.webp` | Pie de página (`Footer.tsx`) |
| `compact` | `logo-compact.webp` | Panel de administración (`admin/layout.tsx`) |
| `isotype` | `isotype.webp` | Página 404 (`not-found.tsx`) y, mediante favicon e icon, la pestaña del navegador |
| `avatar` | `avatar.webp` | Estado vacío de la comunidad en la portada (`page.tsx`); icono de iOS |
| `micro` | `micro-logo.webp` / `micro-logo-black.png` | Firma «Redacción GTA6HUB» del panel de procedencia (`Sources.tsx`), en versión clara u oscura según el fondo |
| `mono-vertical`, `mono-horizontal` | monocromas | Disponibles; ningún uso todavía |
| `watermark` | marcas de agua | Disponibles para material propio. **Nunca** sobre imágenes de Rockstar |

Otros usos:

- El logo horizontal, en PNG, aparece en las imágenes Open Graph dinámicas (`src/app/og/route.tsx`).
- `social-cover.png` es la imagen Open Graph de reserva.
- `favicon-192` y `favicon-512` se usan en el manifiesto (`src/app/manifest.ts`).
