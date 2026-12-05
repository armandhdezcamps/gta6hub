# Informe de implementación de la marca GTA6HUB

Fecha: 2026-12-05. Alcance: la identidad visual GTA6HUB, desde los originales de `LOGOS_GTA/` hasta su integración en la web.

## 1. Punto de partida

- Logo principal en PNG con transparencia real (`IMAGEN_PRINCIPAL.png`, 1672×941).
- Una lámina de 8 variantes secundarias (`logos_secunadrios.png`, 1536×1024).
- Una tercera imagen con estilo del logotipo «VI» de Rockstar (`imagen_secundaria_chula.png`). Se excluyó: no pertenece a la identidad GTA6HUB, su autoría es desconocida y usarla induciría a confusión con la marca oficial del juego.
- La web anterior se llamaba «GTA VI HUB» y su marca era tipográfica, hecha con texto en CSS. Esa marca se ha sustituido por los logos reales en todos los puntos de contacto.

## 2. Qué se ha hecho

### 2.1 Derivados sin tocar los originales

1. **Separación de la lámina** (`scripts/split-logo-sheet.mjs`) por componentes conexas del canal alfa. Produce 8 variantes con transparencia real, exportadas en PNG (máster) y WebP (web), sin reescalar.
2. **Logo principal recortado** a su contenido, sin reescalar (1379×765), más una versión WebP de 960 px para la web.
3. **Monocromas negras** para fondos claros: inversión de color con el alfa intacto. No se ha redibujado nada.
4. **Marcas de agua** clara y oscura al 28 % de opacidad, solo para material propio.
5. **Iconos:**
   - `favicon.ico` real con PNG de 16, 32 y 48 px;
   - `icon.png` de 192 px;
   - `apple-icon.png` de 180 px, sobre fondo carbón porque iOS no admite transparencia;
   - favicons de 192 y 512 px para el manifiesto.
6. **Portada social** 1200×630: logo principal sobre carbón, sin efectos añadidos.

Regenerar los derivados da un resultado idéntico byte a byte. El inventario completo, con resolución, peso y transparencia medidos, está en [`BRAND_ASSET_INVENTORY.md`](BRAND_ASSET_INVENTORY.md).

### 2.2 Registro y componente

- `src/lib/brand.ts` es el registro único de rutas, proporciones, alturas mínimas y usos de cada variante.
- `BrandLogo`:
  - fija la altura y calcula el ancho con la proporción original;
  - aplica la altura mínima de la variante;
  - elige la versión clara u oscura según `surface`;
  - con `decorative`, se oculta a lectores de pantalla.
- Ningún componente escribe la ruta de un logo a mano.

### 2.3 Integración en la web

| Punto de contacto | Variante | Archivo |
| --- | --- | --- |
| Cabecera (todas las páginas) | Horizontal, 30 px, carga prioritaria | `components/layout/Header.tsx` |
| Pie de página | Vertical | `components/layout/Footer.tsx` |
| Entrar / Crear cuenta | Horizontal sobre el formulario; principal si la ilustración oficial no puede mostrarse | `components/auth/AuthLayout.tsx` |
| Bienvenida tras el registro | Principal | `app/bienvenida/page.tsx` |
| Página 404 | Isotipo | `app/not-found.tsx` |
| Panel de administración | Compacto | `app/admin/layout.tsx` |
| Comunidad vacía (portada) | Avatar | `app/page.tsx` |
| Firma «Redacción GTA6HUB» en el panel de procedencia | Micrologo blanco o negro según el fondo | `components/editorial/Sources.tsx` |
| Pestaña del navegador | `favicon.ico`, `icon.png` | `app/` |
| iOS / PWA | `apple-icon.png`, manifiesto | `app/manifest.ts` |
| Open Graph de reserva | Portada social | `app/layout.tsx` |
| Open Graph dinámico | Logo horizontal + titular + línea de marca | `app/og/route.tsx` |

### 2.4 Sistema visual derivado del logo

- **Paleta** extraída del degradado del «6», el contorno cian y las palmeras: magenta, rosa, violeta, azul, coral, naranja y melocotón. Cada color tiene una variante `-ink` o `-deep` que cumple WCAG AA donde el original no llega. Tabla de contrastes en [`BRAND_GUIDELINES.md`](BRAND_GUIDELINES.md).
- **Línea de marca** (degradado violeta → magenta → rosa → naranja). Aparece en filetes, en el subrayado de la cabecera y en la cursiva de los titulares de portada.
- **Tres familias tipográficas** (OFL), servidas desde el propio dominio: Archivo, IBM Plex Sans e IBM Plex Mono.

## 3. Decisiones y su motivo

| Decisión | Motivo |
| --- | --- |
| No se ha creado ningún SVG | Los originales son rasterizados. Un PNG envuelto en `<svg>` sería un vectorial falso. Vectorizar es trabajo del autor del logo. |
| `icon.png` usa 192 px, no 512 | El isotipo original mide 232×264. A 512 px está ampliado y se ve blando. |
| El icono de iOS usa el avatar, no el isotipo | El avatar es cuadrado y lleva el nombre completo, que se reconoce mejor en la pantalla de inicio. iOS exige fondo opaco. |
| Las monocromas negras salen por inversión, no por redibujado | La lámina solo trae monocromos blancos. Invertir el color conserva los píxeles y el alfa exactos. |
| Nada de marca de agua sobre imágenes de Rockstar | No nos pertenecen. Marcarlas sugeriría una autoría o un respaldo que no existen. |
| Las variantes a color solo van sobre fondo oscuro | Es el fondo para el que se diseñaron. Sobre papel se usan las versiones negras. |
| La imagen OG usa Geist, no Archivo | `next/og` (Satori) no lee WOFF2 y las fuentes del sitio solo existen en ese formato. Ver la sección 5. |

## 4. Verificación

- **Visual** a 1440×900 y 375×812:
  - cabecera y menú móvil;
  - pie;
  - entrar y crear cuenta;
  - 404;
  - estado vacío de la comunidad;
  - firma del micrologo en fichas sobre papel (garaje) y sobre carbón (secretos; personajes y guías usan el mismo componente con el mismo fondo);
  - imagen OG por defecto y con titular;
  - iconos a 32, 48, 180 y 192 px.
- **Técnica:**
  - `curl` sobre `/favicon.ico`, `/icon.png`, `/apple-icon.png`, `/manifest.webmanifest` y `/og` → 200 con el tipo correcto;
  - etiquetas `<link rel="icon">` presentes;
  - `favicon.ico` identificado como icono de Windows con 3 PNG dentro.
- **Proporciones:** `BrandLogo` calcula el ancho a partir de la proporción registrada. No hay ningún `width` y `height` incoherentes escritos a mano.

## 5. Pendiente y limitaciones

- **Panel de administración sin revisar en pantalla.** Esta sesión no tuvo acceso a la contraseña de la cuenta de prueba, así que el logo compacto en la barra del panel no se ha comprobado visualmente. El código está y compila. **Pendiente:** entrar con una cuenta de administración y revisar `/admin`.
- **Pantalla de bienvenida sin revisar en pantalla.** Requiere registrar una cuenta. No se creó ninguna cuenta de prueba en la base de datos de desarrollo.
- **Imagen OG con Geist.** Para usar Archivo, añadir a `assets/fonts/` un TTF estático de Archivo ExtraBold (licencia OFL) y cargarlo en `og/route.tsx`. Con Geist, el espaciado entre algunas palabras sale ligeramente irregular.
- **`favicon-512.png` y `avatar-512.png` están ampliados.** Si el autor de la marca entrega el isotipo y el avatar a mayor resolución, o en vectorial, basta con sustituir la salida de `split-logo-sheet.mjs` y volver a ejecutar `build-brand.mjs`.
- **Variantes sin uso todavía:** monocromas y marcas de agua. Están listas para impresos, firmas y material gráfico propio. No se han colocado en la web para no usarlas por usarlas.
- **`public/assets/brand/elements/` está vacía.** La lámina no trae texturas ni patrones, y no se han inventado.
- **Revisión jurídica.** El nombre y el isotipo evocan la estética del juego. Ver la nota de marcas en la guía.
