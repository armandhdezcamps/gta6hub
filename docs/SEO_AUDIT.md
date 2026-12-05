# Auditoría SEO

Fecha: 2026-12-05. Comprobado con peticiones al HTML servido (desarrollo y build de producción), no solo leyendo el código.

## 1. Estado general

| Elemento | Estado |
| --- | --- |
| `<title>` y `description` | Únicos en todas las páginas revisadas. Títulos de 21 a 76 caracteres; descripciones de 69 a 190 |
| `<h1>` | Exactamente uno por página en las 26 páginas revisadas |
| Canónica | Propia en cada página indexable, siempre absoluta (`metadataBase`). Las variantes con parámetros (`/garaje?q=…`, `/garaje/comparar?v=…`) apuntan a la URL limpia |
| Open Graph y Twitter | `og:image` en todas: imagen tipográfica de `/og` con el logo y el titular, `summary_large_image`, `locale es_ES`. Los artículos llevan `publishedTime` y `modifiedTime` |
| Datos estructurados | `WebSite` + `SearchAction` (portada), `BreadcrumbList` (todas las secciones), `NewsArticle`/`Article` (noticias, guías, secretos), `CollectionPage` + `ItemList` (índices), `ProfilePage` (personajes). Las fuentes con URL van en `citation` |
| `robots` | Sin indexar: admin, perfil, entrar, registro, búsqueda, nueva publicación, borradores, fichas de demostración y 404 |
| `sitemap.xml` | Dinámico. 164 URL: 11 secciones, 5 categorías con contenido, 148 fichas publicadas no de demostración y las publicaciones visibles de la comunidad |
| 404 | Código 404 real, con `noindex` |
| Migas de pan | Visibles y en JSON-LD en todas las secciones |
| Idioma | `<html lang="es">`, `inLanguage: es` |

## 2. Hallazgos y correcciones (4.0)

| # | Problema | Fichero | Corrección | Comprobación |
| --- | --- | --- | --- | --- |
| SEO1 | **Canónica global hacia la portada.** El layout declaraba `canonical: '/'`, y lo heredaban las páginas sin canónica propia (404, entrar, registro, búsqueda). Un 404 que dice «mi versión canónica es la portada» confunde a los buscadores | `src/app/layout.tsx` | Se quita del layout. La portada mantiene la suya en `src/app/page.tsx`; las demás páginas indexables ya declaraban la propia | `/` → canónica a la portada; `/no-existe`, `/entrar`, `/buscar` → sin canónica |
| SEO2 | **Páginas de categoría vacías e indexables.** `/guias/categoria/coleccionables`, `/guias/categoria/misiones-principales` y `/noticias/categoria/actualizaciones` respondían 200 sin `noindex` y sin contenido. Ya estaban fuera del sitemap, pero eran rastreables desde el menú de categorías | `src/app/guias/categoria/[slug]/page.tsx`, `src/app/noticias/categoria/[slug]/page.tsx`, `src/lib/content.ts` | `noindex, follow` mientras la categoría no tenga contenido publicado no de demostración (`hasIndexableEntries`). La página sigue disponible para quien llega desde el menú y se indexa sola cuando se publique algo | Las 3 vacías → `noindex, follow`; `consejos`, `analisis`, `sin-spoilers` → indexables |
| SEO3 | **Paginación de noticias.** Todas las páginas del archivo apuntaban su canónica a la primera, así que las noticias antiguas no tendrían una URL indexable que las enlazara. Además, `?pagina=99` respondía 200 con una página vacía | `src/app/noticias/page.tsx`, `src/app/noticias/categoria/[slug]/page.tsx`, `src/app/noticias/NewsIndex.tsx` | Canónica propia por página (`/noticias?pagina=2`) y «· Página N» en el título. Las páginas fuera de rango devuelven 404 | `/noticias?pagina=2`, `?pagina=99` → 404 (hoy hay 8 noticias y 12 por página) |
| SEO4 | **`Host:` en `robots.txt`.** Directiva no estándar que Google ignora; con la URL por defecto anunciaba `http://localhost:3000` | `src/app/robots.ts` | Se elimina | `robots.txt` sin `Host` |
| SEO5 | **Sitemap y fichas de demostración.** Las categorías entraban en el sitemap si tenían cualquier entrada publicada, aunque fuera de demostración (que no se indexa) | `src/app/sitemap.ts` | La consulta exige `is_demo = 0`, igual que para las fichas | Hoy no cambia el resultado: no hay fichas de demostración |

## 3. Pendiente

| Prioridad | Tema | Detalle |
| --- | --- | --- |
| **P1 (despliegue)** | `NEXT_PUBLIC_SITE_URL` | Se incrusta en el build: canónicas, sitemap, Open Graph y JSON-LD. Si se compila sin definirla, todo apunta a `http://localhost:3000`. Debe definirse antes de `npm run build` |
| P2 | Fichas del mapa | Las 114 ubicaciones son indexables y la mayoría tienen poco texto (rótulo del póster, región, precisión). Conviene revisar si todas aportan, o marcar `noindex` en las que solo repiten el nombre hasta tener contenido propio |
| P2 | Imagen OG | Tipográfica para todas las páginas. Las fichas con imagen oficial podrían usarla cuando `OFFICIAL_MEDIA=on` (hoy solo la usa el JSON-LD de los artículos) |
| P3 | `hreflang` e inglés | Las entradas guardan `locale`, pero no hay rutas `/en`. Sin una segunda versión, `hreflang` no aplica |
| P3 | Legales | `/aviso-legal` y `/privacidad` son indexables y están incompletas a la espera de los datos del titular (marcado en la propia página). Es preferible completarlas que ocultarlas |

## 4. Rendimiento

Medido en el build de producción, en móvil (375×812), servidor local. La red real añadirá latencia, pero el peso y la estabilidad son representativos:

| Página | LCP (elemento) | CLS | JS (comprimido / descomprimido) | Otros |
| --- | --- | --- | --- | --- |
| Portada | Ilustración principal, 960w WebP, 157 KB, `fetchPriority="high"` | 0 | 141 KB / 472 KB | HTML de 33 KB comprimido (185 KB sin comprimir, con la carga RSC). Tipografías: 201 KB en 6 ficheros |
| Mapa | Tesela del mapa | 0 | 189 KB / 634 KB (incluye Leaflet) | 4 teselas, 37 KB en la vista inicial |
| Garaje | Bloque de texto | 0 | Compartido con la portada | — |

**Oportunidades** (en `docs/ROADMAP.md`):

- **Tipografías (P2).** IBM Plex Sans se carga en 4 pesos y cursiva. Reducir a 400, 600 y cursiva ahorraría parte de los 201 KB, pero cambia la composición y hay que revisarlo visualmente.
- **Precarga de CSS (P3).** El navegador avisa de que un CSS precargado por Next no se usa en los primeros segundos. Es un aviso del framework, sin efecto visible.
