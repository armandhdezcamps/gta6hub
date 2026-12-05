# Auditoría de preparación para GitHub

Fecha: 2026-12-05. Objetivo: publicar GTA6HUB en un repositorio de GitHub (`gta6hub`, rama `main`) sin exponer información privada y sin publicar material cuya licencia no lo permita.

En este documento no aparece el valor de ningún secreto.

## 1. Proyecto

| Dato | Valor |
| --- | --- |
| Raíz | La carpeta del proyecto (contiene `package.json`, `next.config.ts`, `src/`) |
| Framework | Next.js 16.4.6 (App Router, Turbopack) + React 19.3.1 + TypeScript 5.9.3 |
| Node.js | Requisito `>=24` (`engines`); desarrollado con Node 26.14.0, instalado en `~/.local/node` (fuera del `PATH` del sistema, que tiene Node 18) |
| Gestor de paquetes | npm 11 (`package-lock.json`, lockfile v3) |
| Dependencias | `next`, `react`, `react-dom`, `leaflet`, `zod`; desarrollo: `typescript` y tipos. `sharp` llega como dependencia de Next |
| Scripts | `dev`, `build`, `start`, `typecheck`, `admin:create`; añadidos en esta preparación: `media:verify`, `map:tiles` |
| Nombre del paquete | Era `gta-vi-hub`; ahora `gta6hub` en `package.json` y `package-lock.json`, coherente con la marca y el repositorio |

### Estructura

| Ruta | Contenido | ¿Se publica? |
| --- | --- | --- |
| `src/` | Código de la aplicación (179 ficheros) | Sí |
| `public/` | Derivados de la marca GTA6HUB (32 ficheros) | Sí |
| `scripts/` | Auditoría, registro, marca, teselas, verificación, administración | Sí |
| `docs/` | Auditoría de recursos, marca, informes | Sí |
| `LOGOS_GTA/` | Originales de la marca (2) + una ilustración de autoría desconocida | Solo los 2 originales de la marca |
| `GTA_VI_HUB_RESOURCE_STARTER/` | Kit de arranque: documentación, esquemas, CSV de ejemplo | Sí (sin datos privados) |
| `recursos/` | Seis ficheros de texto con URL de referencia | Sí (son enlaces públicos) |
| `data/resource-audit.json` | Medición y SHA-256 de cada recurso | Sí (metadatos) |
| `data/hub.db*`, `data/hub-backup-pre-002.db` | Base de datos local y copia de seguridad | **No** |
| `data/media-cache/`, `data/map-tiles/` | Derivados de imágenes de Rockstar | **No** |
| `GTAVI_Artwork_Wallpapers/`, `GTAVI_Screenshots/` | Material oficial de Rockstar (284 ficheros, 430 MB) | **No** (sección 5) |
| `.env.local` | Configuración local con credenciales de prueba | **No** |
| `.env.example` | Plantilla sin valores secretos | Sí |
| `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `next-env.d.ts` | Dependencias, compilación y cachés | **No** |
| `.claude/` | Configuración local del asistente (servidor de vista previa) | **No** |

## 2. Git y GitHub

| Comprobación | Resultado |
| --- | --- |
| Git instalado | Sí, 2.43.0 (`/usr/bin/git`) |
| Repositorio previo | No existía `.git`: no hay historial que conservar |
| Repositorio creado | `git init -b main`, todavía sin commits |
| Identidad de Git (`user.name` / `user.email`) | **Sin configurar.** Hace falta para el commit (sección 7) |
| GitHub CLI (`gh`) | **No instalado** |
| Sesión de GitHub | No hay `gh` ni credenciales de GitHub guardadas. Existe una clave SSH (`~/.ssh/id_ed25519`), pero `~/.ssh/config` solo define un host que no es GitHub y no se ha comprobado si la clave está registrada en GitHub |
| `.gitignore` | Existía, con 12 reglas. Se han conservado todas y se ha ampliado (sección 4) |

## 3. Información privada y secretos

Búsqueda en los 211 ficheros de texto publicables (código, JSON, CSS, Markdown, CSV, HTML, plantillas de entorno). Patrones comprobados:

- claves privadas PEM/OpenSSH;
- tokens de GitHub (`ghp_`, `github_pat_`…), OpenAI/Anthropic (`sk-…`), AWS (`AKIA…`), Google (`AIza…`) y Slack (`xox…`);
- JWT;
- asignaciones `PASSWORD=`, `SECRET=`, `TOKEN=`, `API_KEY=`;
- cadenas de conexión con usuario y contraseña;
- rutas personales y correos electrónicos.

| Hallazgo | Fichero | Valoración | Acción |
| --- | --- | --- | --- |
| `ADMIN_PASSWORD='…'` en un comentario de uso | `scripts/create-admin.mjs` | Falso positivo: es un valor de ejemplo, el mismo que muestra el README | Ninguna |
| `const SECRETS` | `src/lib/seed/secrets.ts` | Falso positivo: son los «secretos» del juego (contenido editorial) | Ninguna |
| Ruta absoluta del ordenador local (incluye el nombre de usuario del sistema) | `docs/IMPLEMENTATION_REPORT.md` | Dato personal menor | Sustituida por «raíz del repositorio» |
| Credenciales reales | `.env.local` | Credenciales de prueba de la cuenta de administración local | **Excluido.** No se ha leído ni modificado su contenido |
| Cuentas de usuario | `data/hub.db`, `data/hub-backup-pre-002.db` | Hashes de contraseñas, sesiones y datos de cuentas | **Excluidos** |

Comprobaciones adicionales:

- **Los valores de `.env.local` no aparecen en ningún fichero publicable.** Se comprobó comparando por contenido sin mostrar los valores; el fichero temporal se destruyó.
- **No hay correos electrónicos** en los ficheros publicables.
- **Las imágenes de marca no llevan metadatos incrustados** (EXIF, XMP, IPTC, comentarios): se comprobaron 37 ficheros.

## 4. `.gitignore`

Se conservan las 12 reglas originales y se añaden:

- **Compilación:** `build/`, `dist/`, `coverage/`, `.turbo/`, `.vercel/`.
- **Entorno y secretos:** `.env.*` con la excepción `!.env.example`; `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `id_rsa*`, `id_ed25519*`.
- **Datos:** `*.sqlite`, `*.sqlite3` (además de `data/*.db` y `data/*.db-*`, que ya estaban).
- **Material de Rockstar:** `GTAVI_Artwork_Wallpapers/`, `GTAVI_Screenshots/` y `LOGOS_GTA/imagen_secundaria_chula.png`.
- **Registros y temporales:** `*.log`, `npm-debug.log*` y equivalentes, `.cache/`, `*.tmp`, `*.swp`, `.DS_Store`.
- **Configuración local:** `.idea/`, `.vscode/`, `.claude/`.

Los recursos que necesita la web para funcionar **no** se excluyen: derivados de marca, iconos, código, registro de recursos y documentación.

## 5. Ficheros grandes y licencias

**Tamaño.** Ningún fichero supera el límite de GitHub de 100 MB por fichero, ni su aviso de 50 MB:

- `Leonida_Map_Poster_Printable.jpg`: 40,9 MB;
- `Cover_Art_Poster_Printable.jpg`: 31,2 MB.

Ambos son material de Rockstar y quedan fuera. Lo que se publica pesa **6,3 MB en 251 ficheros**. El mayor es `logo-primary.png`, con 926 KB.

**Licencias:**

| Recurso | Licencia | Decisión |
| --- | --- | --- |
| 266 imágenes oficiales de Rockstar + 18 «With_Logos» | © Rockstar Games / Take-Two. Descargadas de la galería de prensa oficial, **sin licencia explícita de redistribución** | **No se publican.** Se documenta cómo obtenerlas de la fuente oficial (README) y cómo verificarlas (`npm run media:verify`, por SHA-256) |
| Teselas y caché de imágenes | Derivados del material anterior | No se publican; se regeneran con los scripts |
| `LOGOS_GTA/imagen_secundaria_chula.png` | Autoría desconocida | No se publica |
| Logos GTA6HUB (`LOGOS_GTA/` ×2, `public/assets/brand/`) | Del titular del proyecto | Se publican |
| Tipografías Archivo, IBM Plex | SIL OFL. `next/font` las descarga al compilar; no están en el repositorio | Sin acción |
| Código y documentación | Sin licencia al preparar la publicación; el titular eligió después **MIT** | `LICENSE` añadido. La marca GTA6HUB queda fuera de la licencia (README) |

**Con el repositorio tal cual, la web funciona completa.** Se comprobó con un clon limpio construido solo con los ficheros preparados y `OFFICIAL_MEDIA=off`. En el sitio de las imágenes oficiales aparecen estados editoriales con enlace a la galería de Rockstar.

## 6. Comprobaciones técnicas

| Comprobación | Resultado |
| --- | --- |
| Dependencias | Ya instaladas (`node_modules` coherente con `package-lock.json`). No se instaló nada nuevo |
| TypeScript (`tsc --noEmit`) | Sin errores |
| ESLint | **No disponible:** el proyecto no tiene ESLint instalado ni configurado (Next 16 ya no incluye `next lint`). No se ha añadido para no meter dependencias nuevas. Ver próximos pasos |
| Build de producción (`next build`) | Correcto, sin avisos: 42 páginas generadas. También correcto en el clon limpio |
| Rutas | 37 rutas públicas → 200; 4 protegidas → 307 a `/entrar`; 4 inexistentes o excluidas → 404 |
| Referencias a recursos | 15 rutas de marca en `src/lib/brand.ts`: todas existen. 148 fichas de contenido: todas sus imágenes existen en el registro y ninguna está excluida |
| Material oficial | `npm run media:verify`: 266/266 ficheros presentes y con el SHA-256 del registro (en esta máquina) |
| HTML válido (enlaces anidados) | 0 enlaces anidados en las 21 páginas principales, con y sin material oficial (tras la corrección de abajo) |

### Error encontrado y corregido

**Ya existía antes de esta preparación, pero solo se veía sin el material oficial**, que es justo como arranca un clon del repositorio.

- **Síntoma.** Con `OFFICIAL_MEDIA=off`, el estado «imagen no disponible» incluía un enlace «Ver en la galería de Rockstar». En la portada (carrusel de personajes) y en `/personajes` (tarjetas), ese estado está dentro de una tarjeta que ya es un enlace. Un `<a>` dentro de otro es HTML inválido y React lanzaba un error de hidratación (#418) en el navegador.
- **Corrección mínima.** `Photo` acepta `fallbackLink={false}` y esas tres tarjetas lo usan. Las fichas de detalle mantienen el enlace a la galería. Con `OFFICIAL_MEDIA=on` no cambia nada: ni diseño ni funcionamiento.

## 7. Bloqueos para publicar

1. **GitHub CLI no instalado ni sesión iniciada.** Hace falta para crear el repositorio y subirlo sin manejar contraseñas ni tokens a mano.
2. **Identidad de Git sin configurar.** El autor del commit queda publicado: conviene usar el correo privado `…@users.noreply.github.com` de la cuenta de GitHub.
3. **Confirmación del titular** para crear el repositorio público y para dejar fuera el material de Rockstar.
