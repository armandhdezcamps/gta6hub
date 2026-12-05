# GTA6HUB

**Plataforma independiente en español dedicada a GTA VI, con mapas, guías, vehículos, personajes, secretos y noticias.**

Publicación editorial para el público hispanohablante sobre *Grand Theft Auto VI*. Incluye:

- noticias con fuentes;
- guías con nivel de spoilers;
- mapa interactivo de Leónida sobre el póster oficial;
- enciclopedia de personajes con relaciones documentadas;
- garaje con comparador;
- base de datos de secretos con etiquetas de verificación;
- herramientas de progreso;
- comunidad moderada;
- panel de administración.

> **Aviso de independencia.** GTA6HUB es un proyecto independiente, **sin afiliación, patrocinio ni aprobación** de Rockstar Games ni de Take-Two Interactive. «Grand Theft Auto», «GTA», «Rockstar Games» y los nombres, logotipos e imágenes asociados son marcas y material de sus respectivos titulares.

**Tecnologías:**

- Next.js 16 (App Router, Turbopack), React 19 y TypeScript 5.9;
- SQLite nativo de Node (`node:sqlite`) con búsqueda FTS5;
- Leaflet 1.9 para el mapa;
- zod para la validación;
- sharp para las imágenes;
- CSS Modules.

Sin servicios externos de pago.

**Documentación:**

- [`docs/IMPLEMENTATION_REPORT.md`](docs/IMPLEMENTATION_REPORT.md): estado real del proyecto, limitaciones y próximos pasos.
- [`docs/RESOURCE_AUDIT.md`](docs/RESOURCE_AUDIT.md): auditoría fichero a fichero.
- [`docs/BRAND_GUIDELINES.md`](docs/BRAND_GUIDELINES.md): guía de marca.
- [`docs/BRAND_ASSET_INVENTORY.md`](docs/BRAND_ASSET_INVENTORY.md): inventario de recursos de marca.
- [`docs/BRAND_IMPLEMENTATION_REPORT.md`](docs/BRAND_IMPLEMENTATION_REPORT.md): informe de implementación de la marca.

---

## Puesta en marcha

**Requisitos:**

- **Node.js ≥ 24** (desarrollado con Node 26.14) y npm;
- ningún servicio externo: la base de datos es el SQLite que trae Node (`node:sqlite`) y las imágenes se procesan con `sharp`, que instala Next.

```bash
git clone <URL-del-repositorio> gta6hub
cd gta6hub
npm install
cp .env.example .env.local   # revisa los valores; OFFICIAL_MEDIA=off por defecto
npm run dev                  # http://localhost:3000
```

| Comando | Hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:3000` |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run typecheck` | Comprobación de tipos con TypeScript |
| `npm run admin:create` | Crea una cuenta de administración (ver abajo) |
| `npm run media:verify` | Comprueba que el material oficial descargado coincide con el registro (SHA-256) |
| `npm run map:tiles` | Genera las teselas del mapa desde el póster oficial |

En el primer arranque se crea `data/hub.db`, se aplican las migraciones y se carga el contenido inicial.

**Cuenta de administración.** Hay dos formas:

1. Variables `ADMIN_EMAIL`, `ADMIN_USERNAME` y `ADMIN_PASSWORD` en `.env.local`: si no existe ningún administrador, se crea al arrancar.
2. Script: `ADMIN_PASSWORD='frase-larga' npm run admin:create -- --email tu@correo --username tunombre`.

`.env.local` no se publica: cada instalación define su propia cuenta. Borra esas variables después del primer arranque.

### Material oficial de Rockstar (no incluido en el repositorio)

Las capturas, ilustraciones y el póster del mapa de Leónida (266 ficheros, unos 430 MB) son material de Rockstar Games. Rockstar no concede una licencia explícita de redistribución, así que **no se publican aquí**. El registro `src/lib/assets/registry.json` sí está publicado: guarda la ruta, la fuente, la licencia y el SHA-256 de cada fichero.

- **Sin el material** (`OFFICIAL_MEDIA=off`, valor por defecto): la web funciona completa. En lugar de las imágenes y del mapa base muestra estados editoriales con enlace a la galería oficial. Los puntos del mapa y la lista siguen funcionando.
- **Con el material**, para desarrollo o revisión local:
  1. Descarga de [rockstargames.com/VI/media](https://www.rockstargames.com/VI/media) los archivos oficiales `GTAVI_Screenshots.zip` y `GTAVI_Artwork_Wallpapers.zip`.
  2. Descomprímelos en la raíz del proyecto (`GTAVI_Screenshots/` y `GTAVI_Artwork_Wallpapers/`).
  3. Ejecuta `npm run media:verify` para comprobar ruta y SHA-256 de cada fichero.
  4. Ejecuta `npm run map:tiles` para generar el mapa.
  5. Pon `OFFICIAL_MEDIA=on` en `.env.local`.

Publicar ese material en un sitio público es decisión del titular. Ver la sección 3 de `docs/IMPLEMENTATION_REPORT.md`.

Producción: `npm run build && npm start`.

### Scripts de recursos

Todos leen los originales sin modificarlos y escriben en directorios de derivados.

| Script | Hace |
| --- | --- |
| `node scripts/audit-resources.mjs` | Mide cada fichero (formato, tamaño, resolución, alfa real, SHA-256) → `data/resource-audit.json` |
| `node scripts/build-asset-registry.mjs` | Registro central de imágenes con procedencia, licencia y uso permitido → `src/lib/assets/registry.json` |
| `node scripts/write-resource-audit-doc.mjs` | Genera `docs/RESOURCE_AUDIT.md` a partir de lo anterior y del uso real en la web |
| `node scripts/split-logo-sheet.mjs` | Separa la lámina de logos en 8 variantes con transparencia real |
| `node scripts/build-brand.mjs` | Logo principal, monocromas negras, marcas de agua, `favicon.ico`, iconos y portada social |
| `node scripts/build-map-tiles.mjs` | Teselas del mapa de Leónida desde el póster imprimible → `data/map-tiles/` |

Los derivados de imagen para la web (`/img/{id}/{ancho}.webp`) se generan bajo demanda y se guardan en `data/media-cache/`. La primera petición de cada tamaño es lenta.

---

## Arquitectura

| Capa | Decisión | Motivo |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript | Renderizado en servidor para SEO y rutas API en el mismo proyecto |
| Datos | SQLite vía `node:sqlite`, migraciones en `src/lib/migrations.ts` (esquema v2) | Sin servicios de pago ni binarios nativos; una instancia sirve con holgura a un sitio editorial |
| Búsqueda | FTS5 con `remove_diacritics` | Texto completo, insensible a tildes, sin servicios externos |
| Autenticación | Sesiones propias: token aleatorio en cookie `httpOnly`/`SameSite=Lax`, hash SHA-256 en base de datos, contraseñas con scrypt | Sin dependencias y sin exponer secretos en el cliente |
| Validación | zod en acciones de servidor, rutas API y datos de cada tipo de ficha | |
| Mapa | Leaflet 1.9 con `CRS.Simple` sobre teselas del póster oficial | Plano de imagen: no se finge una georreferenciación que no existe |
| Imágenes | Registro central + derivados WebP con `sharp` | Originales intactos; crédito y permisos en un solo sitio |
| Estilos | CSS propio: tokens en `globals.css` + CSS Modules por sección | Control total de la dirección de arte, sin plantillas |

### Modelo de contenido

Una tabla `entries` con discriminador `type` (`news`, `guide`, `character`, `vehicle`, `secret`, `location`). Campos comunes:

- titular, entradilla y cuerpo en Markdown;
- categoría y estado (`draft`/`published`/`archived`);
- **verificación**: `official` (confirmado oficialmente), `ingame` (verificado en el juego), `community` (documentado por la comunidad), `theory` (teoría) o `pending` (pendiente);
- **spoilers**: `none`/`minor`/`major`;
- imagen del registro (`image_asset`);
- **fuentes** con URL, editor, fecha de publicación, fecha de consulta, evidencia y licencia.

Los datos propios de cada tipo van en la columna JSON `data` y se validan con los esquemas de `src/lib/entry-schema.ts`. Por ejemplo:

- localización: `x`/`y` normalizadas 0..1 sobre el póster, precisión `exact`/`approximate`/`area`/`unknown` y cuadrícula del póster;
- vehículo: estadísticas `null` hasta que se midan, y escala;
- personaje: relaciones documentadas con fuente.

Además: `users`, `sessions`, `media` (subidas, con crédito y licencia obligatorios), `categories`, `marks` (favoritos, visitados, recogidos, completados), `checklist_items`, `posts`, `comments`, `votes`, `reports` y `audit_log`.

### Mapa de carpetas

```
src/app/            rutas (cada sección con su composición propia)
  actions/          acciones de servidor: auth, comunidad, admin
  admin/            panel protegido por roles
  api/              progreso, checklist, búsqueda, subida de medios
  img/ tiles/ og/   derivados de imagen, teselas del mapa, imagen Open Graph
src/components/     brand, layout, editorial, media, map, garage, community, tools, auth, admin, ui
src/lib/            datos, auth, marca, registro de recursos, markdown seguro, SEO, taxonomía, semilla
scripts/            auditoría, registro, marca, teselas, administración
public/assets/brand derivados de la marca (los originales siguen en LOGOS_GTA/)
docs/               auditoría, marca e informe de implementación
```

### Roles

| Rol | Puede |
| --- | --- |
| Jugador | Progreso, favoritos, publicar, comentar, votar, denunciar |
| Editor | Contenido, medios y categorías |
| Moderador | Cola de denuncias, ocultar, restaurar y eliminar contenido de la comunidad |
| Administrador | Todo, más usuarios, roles, suspensiones y registro de actividad |

Con tres denuncias de usuarios distintos, un contenido se oculta automáticamente hasta que moderación lo revisa.

---

## Identidad y dirección de arte

- **Marca GTA6HUB.** Los logos reales de `LOGOS_GTA/`, sin redibujar. Todas las variantes pasan por `src/lib/brand.ts` y el componente `BrandLogo`, que mantiene la proporción y la altura mínima. Reglas completas en [`docs/BRAND_GUIDELINES.md`](docs/BRAND_GUIDELINES.md).
- **Paleta del logo.** Magenta #F114CC, rosa #F733B1, violeta #AE1DE7, azul #52A1FA, coral #FB6E8E, naranja #FC9278 y melocotón #FCAE85, con variantes accesibles para texto. Fondos carbón #0A0B0E y papel #F4F0EA.
- **Tipografía.** Archivo (titulares), IBM Plex Sans (texto y cursivas editoriales) e IBM Plex Mono (etiquetas y datos). Las tres con licencia OFL, servidas desde el propio dominio.
- **Fotografía oficial con disciplina.** Las ilustraciones y capturas de Rockstar se usan con crédito, con su punto focal y sin la marca encima. Si los permisos no lo permiten, no se sustituyen por imágenes inventadas.
- **Verificación visible.** Cada estado tiene color y forma propios. El panel de procedencia de cada ficha muestra de dónde sale cada dato.
- **Accesibilidad.** Contraste AA en los pares de texto, foco visible, enlace para saltar al contenido, mapa navegable por teclado y `prefers-reduced-motion` respetado.

Tokens: `src/app/globals.css`.

---

## SEO

- Metadatos únicos por página, URL canónica propia (también en cada página del archivo de noticias) y Open Graph/Twitter con imagen generada en `/og` (logo + titular).
- `sitemap.xml` dinámico y `robots.txt`. Las categorías sin contenido publicado, la búsqueda, el acceso y las fichas de demostración no se indexan.
- Auditoría completa: [`docs/SEO_AUDIT.md`](docs/SEO_AUDIT.md).
- Datos estructurados: `BreadcrumbList`, `NewsArticle`/`Article`, `CollectionPage`, `ProfilePage` y `WebSite` con `SearchAction`.
- Los 404 devuelven el código 404 real.

---

## Contenido y honestidad editorial

El contenido inicial procede de fuentes comprobadas:

- el Newswire de Rockstar;
- la web oficial de GTA VI, incluida «Only in Leonida»;
- el póster oficial de Leónida;
- la galería oficial;
- Wikipedia, citada como fuente secundaria.

No hay contenido de demostración ni datos de relleno:

- **Mapa.** 186 lugares con fuente oficial: rótulos, aguas y escudos de carretera leídos sobre el póster oficial, y negocios, garajes y lugares de los personajes que nombra la web oficial. 171 tienen marcador, con precisión aproximada (rótulo) o de zona. Los otros 15 Rockstar los nombra sin decir dónde están, así que van solo en la lista. Ningún punto se presenta como exacto. Cada lugar muestra uno de cinco niveles de evidencia. Las categorías que requieren verificación en partida (coleccionables, misiones, gasolineras, restaurantes…) están vacías y la web lo dice. Detalle: [`docs/LEONIDA_MAP_AUDIT.md`](docs/LEONIDA_MAP_AUDIT.md).
- **Garaje.** 7 vehículos con nombre oficial. Sin estadísticas ni imágenes hasta que se midan o se documenten. El comparador solo compara datos medidos en la misma escala.
- **Personajes.** Solo relaciones documentadas, cada una con su fuente.

Detalle completo y limitaciones: [`docs/IMPLEMENTATION_REPORT.md`](docs/IMPLEMENTATION_REPORT.md).

**Aviso:** subir `SEED_VERSION` en `src/lib/seed/index.ts` vuelve a escribir las entradas sembradas y sobrescribe las ediciones que se hayan hecho en el panel sobre ellas.

---

## Pendiente y fuera de alcance

- **Derechos de las imágenes oficiales.** Ver la sección 3 del informe.
- **Datos legales del titular** (aviso legal y privacidad): nombre o razón social, NIF y contacto. Están marcados en las propias páginas.
- **Contenido verificado en partida:** coleccionables, misiones, calibración del mapa y estadísticas de vehículos.
- **Correo saliente** (recuperar contraseña y verificar el correo): requiere un proveedor SMTP o transaccional. Hasta entonces, un administrador puede restablecer el acceso con `npm run admin:create` y los usuarios pueden cambiar su contraseña desde el perfil.
- **Escalado horizontal:** el limitador de frecuencia vive en memoria y SQLite asume una sola instancia. Para varias réplicas, cambia a Postgres y a un almacén compartido (Redis).
- **CSP con nonces:** ya hay una política de contenido de base (solo el propio dominio) y HSTS en producción; falta quitar `'unsafe-inline'` de los scripts con un nonce por petición. Ver [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md).
- **Copias de seguridad de SQLite:** todavía sin script ni tarea programada (ver [`docs/ROADMAP.md`](docs/ROADMAP.md), P1-9).
- **Internacionalización:** las entradas ya guardan `locale`; faltan las rutas `/en` y `hreflang`.
- **Analítica:** no hay seguimiento. «Lo más leído» usa un contador de visitas propio.

## Licencia

El código y la documentación de este repositorio se publican con la **[licencia MIT](LICENSE)**.

**Fuera de la licencia MIT:**

- **Marca GTA6HUB:** el nombre y los logos (`LOGOS_GTA/`, `public/assets/brand/`, y `favicon.ico`, `icon.png` y `apple-icon.png` en `src/app/`) son del titular del proyecto, con todos los derechos reservados. Si reutilizas el código, sustituye la marca por la tuya.
- **Material y marcas de terceros:** «Grand Theft Auto», «GTA», «Rockstar Games» y su material (que no se incluye en el repositorio) pertenecen a sus titulares. La licencia MIT no concede ningún derecho sobre ellos.
- **Tipografías:** Archivo e IBM Plex mantienen su licencia SIL Open Font License.

## Despliegue

Cualquier servidor con Node 24+ y disco persistente: VPS, Fly.io con volumen, Railway… Hay que incluir:

- los originales de imagen, porque los derivados se generan desde ellos;
- `data/map-tiles/`.

Variables: `NEXT_PUBLIC_SITE_URL`, `OFFICIAL_MEDIA`, y opcionalmente `DATABASE_PATH`, `UPLOADS_DIR` y `TRUSTED_PROXY_HOPS`. Plataformas sin disco persistente, como Vercel o Netlify, necesitarían una base de datos gestionada y un almacenamiento de objetos para los derivados.

- **`NEXT_PUBLIC_SITE_URL` se incrusta al compilar:** defínela antes de `npm run build`, o las canónicas, el sitemap y Open Graph apuntarán a `localhost`.
- **Proxy inverso con HTTPS** (nginx, Caddy…) delante de `next start`, que añada la IP real a `X-Forwarded-For`. Si hay varios proxies encadenados (CDN + nginx), `TRUSTED_PROXY_HOPS` indica cuántos.
- **Una sola instancia:** SQLite y el limitador de frecuencia viven en el propio servidor.
- Lista completa: [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md), §6. Estado del producto y prioridades: [`docs/PRODUCT_AUDIT.md`](docs/PRODUCT_AUDIT.md) y [`docs/ROADMAP.md`](docs/ROADMAP.md).
