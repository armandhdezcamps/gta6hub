# Auditoría de seguridad

Fecha: 2026-12-05 · Versión auditada: `cd5201d` y cambios de la fase 4.0 (sin commit todavía).

En este documento no aparece el valor de ningún secreto ni credencial.

## 1. Alcance y método

Se revisó el código, sin herramientas de terceros, en estas áreas:

- autenticación, sesiones, cookies y contraseñas;
- permisos de la administración, Server Actions y rutas `/api`;
- subidas de ficheros;
- validación de entradas, renderizado de Markdown (XSS) y consultas SQL;
- cabeceras HTTP, errores, secretos y variables de entorno.

Las conclusiones se comprobaron así:

- con peticiones reales al servidor de desarrollo y a un build de producción (`next start`);
- con un *fuzzer* de Markdown: 18 cargas maliciosas y 8 casos de enlaces;
- con pruebas unitarias del limitador y del cálculo de contraseñas;
- con una prueba del borrado de sesiones sobre una copia de la base de datos.

**Limitación.** No se pudo iniciar sesión como administrador. El clasificador de seguridad del asistente bloqueó crear una cuenta de administración de prueba, y las credenciales locales de `.env.local` no se leen. Las guardas del panel se revisaron en el código y con peticiones sin sesión, no navegando como administrador.

## 2. Lo que ya estaba bien

| Área | Estado |
| --- | --- |
| Contraseñas | scrypt (N=16384, r=8, p=1, sal de 16 bytes) y comparación en tiempo constante (`timingSafeEqual`). Mínimo de 10 caracteres |
| Sesiones | Token aleatorio de 32 bytes. En la base solo se guarda su SHA-256. Cookie `hub_session` con `httpOnly`, `SameSite=Lax` y `Secure` en producción; caduca a los 30 días. Las sesiones caducadas se limpian al crear otra |
| Permisos | Mapa de permisos por rol (`admin.access`, `content.manage`, `media.manage`, `community.moderate`, `users.manage`) comprobado **en el servidor** en cada Server Action de administración y en cada página del panel salvo el resumen (corregido, §3) |
| CSRF | Server Actions: comprobación de origen de Next. Rutas `/api` que modifican datos: `sameOrigin()` exige `Origin` igual al host. `readJson()` exige `Content-Type: application/json`. Cookie `SameSite=Lax` |
| SQL | Todas las consultas usan parámetros (`?`). La búsqueda FTS5 sanea la consulta antes de pasarla a `MATCH` |
| XSS | El Markdown escapa todo el HTML antes de aplicar formato y los enlaces pasan por una lista blanca (`http(s)`, rutas internas, anclas). `JsonLd` escapa `<`. React escapa el resto |
| Subidas | Solo usuarios con `media.manage`. Tamaño máximo de 8 MB y tipo detectado por los primeros bytes del fichero, no por la extensión. Se sirven desde `/media/[file]` solo si están registradas, con `Content-Security-Policy: default-src 'none'` |
| Imágenes derivadas | `/img/[id]/[w]` solo acepta anchos de una lista cerrada: no se puede llenar el disco pidiendo tamaños arbitrarios |
| Redirecciones | `safeNext()` solo admite rutas internas y rechaza `//` y `/\` |
| Errores | `error.tsx` y `not-found.tsx` propios. En producción Next no muestra trazas |
| Secretos | `.env.local` y las bases de datos están fuera del repositorio (`.gitignore`). La cuenta inicial de administración se crea desde variables de entorno o con `npm run admin:create`, que lee la contraseña de una variable y no de un argumento |

## 3. Hallazgos y estado

Gravedad: **Alta** (explotable sin cuenta o con impacto directo), **Media** (requiere condiciones), **Baja** (defensa en profundidad).

| # | Hallazgo | Gravedad | Fichero | Estado |
| --- | --- | --- | --- | --- |
| S1 | **Enlaces externos disfrazados de internos.** En comentarios y publicaciones, `[texto](/\dominio.com)` pasaba el filtro como ruta interna y el navegador lo abre como `//dominio.com`. Permite *phishing* con aspecto de enlace propio | Media | `src/lib/markdown.ts` | **Corregido.** Las rutas internas no pueden empezar por `//` ni `/\` ni contener `\` |
| S2 | **Límite de inicio de sesión eludible.** La clave del limitador era el primer valor de `X-Forwarded-For`, que elige el cliente: cambiando la cabecera en cada intento no había límite. Next solo rellena esa cabecera si la petición no la trae (comprobado en `next/dist/server/base-server.js`) | Alta | `src/lib/rate-limit.ts`, `src/app/actions/auth.ts` | **Corregido.** Se usa la entrada que añade el proxy de confianza (la última; `TRUSTED_PROXY_HOPS` para cadenas de varios proxies). Además, límite **por cuenta**: 10 intentos cada 15 minutos por correo, que se aplica aunque la IP se falsee |
| S3 | **Guarda solo en el layout del panel.** `/admin` (resumen) confiaba en la comprobación del layout. En navegaciones parciales Next no vuelve a ejecutar el layout, así que la página puede pedirse sin esa guarda | Media | `src/app/admin/page.tsx` | **Corregido.** La página llama a `requirePermission('admin.access')` como las demás |
| S4 | **Sin política de contenido (CSP) ni HSTS** | Media | `next.config.ts` | **Corregido (base).** Ver §4 |
| S5 | **Enumeración de cuentas por tiempo.** Con un correo inexistente el inicio de sesión respondía sin calcular scrypt (unos 0 ms frente a unos 30 ms) | Baja | `src/lib/passwords.ts`, `src/app/actions/auth.ts` | **Corregido.** `verifyDummyPassword()` hace el mismo cálculo. Medido: 28,5 ms frente a 31,7 ms |
| S6 | **Cambiar la contraseña no cerraba las demás sesiones**, y el formulario no tenía límite de intentos | Media | `src/app/actions/auth.ts`, `src/lib/auth.ts` | **Corregido.** `revokeOtherSessions()` borra las demás sesiones del usuario y conserva la actual; 5 intentos cada 15 minutos. El aviso lo indica |
| S7 | **Ruta de revalidación elegida por el cliente.** Comentar o borrar un comentario invalidaba la caché de la ruta que enviaba el formulario | Baja | `src/app/actions/community.ts` | **Corregido.** La ruta se calcula en el servidor a partir del contenido comentado; el campo `path` del formulario se ignora |
| S8 | **El registro revela si un correo ya existe** («Ya existe una cuenta con ese correo») | Baja | `src/app/actions/auth.ts` | **Pendiente (P2).** Evitarlo exige verificar el correo por email, y eso requiere un proveedor de correo. Mitigación actual: 5 registros por hora y conexión |
| S9 | **`/og` genera una imagen por cada título distinto**, sin límite. Cambiando el parámetro se esquiva la caché y se consume CPU | Baja | `src/app/og/route.tsx` | **Pendiente (P2).** Entrada limitada a 120 caracteres y caché de 24 h. Propuesta: aceptar solo títulos de páginas existentes o limitar por IP |
| S10 | **`/api/search` sin límite de frecuencia** | Baja | `src/app/api/search/route.ts` | **Pendiente (P3).** Consulta FTS barata, limitada a 120 caracteres y con caché privada de 30 s |
| S11 | **Limitador en memoria.** Se vacía al reiniciar y no se comparte entre procesos | Baja | `src/lib/rate-limit.ts` | **Pendiente (P2).** Suficiente para una instancia. Para varias, una tabla SQLite o Redis |

## 4. Cabeceras HTTP (después de 4.0)

Comprobadas en el build de producción:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; worker-src 'self' blob:;
  manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000          (solo en producción)
Cross-Origin-Opener-Policy: same-origin
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

**Qué aporta la CSP:**

- impide cargar scripts, estilos, fuentes o imágenes de otros dominios;
- impide enviar datos a otros orígenes con `fetch` o WebSocket;
- impide incrustar la web en marcos (*clickjacking*);
- impide cambiar `<base>` o enviar formularios fuera del sitio.

Todo lo que usa la web se sirve desde el propio dominio: tipografías de `next/font`, `/media`, `/img`, `/tiles` y `/og`.

**Límite conocido.** `script-src` mantiene `'unsafe-inline'`, porque Next inserta scripts en línea para hidratar. Quitarlo exige generar un *nonce* por petición en `proxy.ts` (P2). Todas las páginas ya son dinámicas, así que no se perderían páginas estáticas.

**HSTS** va sin `includeSubDomains` ni `preload` hasta confirmar que todos los subdominios del dominio final sirven HTTPS.

**Verificación (build de producción, sin infracciones de CSP en consola):**

- portada y búsqueda instantánea (llamada a `/api/search` correcta);
- mapa: Leaflet, 114 marcadores, teselas cargadas;
- comparador;
- ficha de personaje, noticia, herramientas e inicio de sesión.

## 5. Riesgos residuales

- **Bloqueo por cuenta.** El límite por correo permite que alguien bloquee el inicio de sesión de otra persona durante 15 minutos a base de intentos fallidos. Es el compromiso habitual frente a la fuerza bruta distribuida.
- **Sin proxy delante, la IP sigue siendo manipulable.** El límite por cuenta cubre el inicio de sesión, pero los límites por conexión del registro y las denuncias dependen de la IP. En producción debe haber un proxy inverso (§6).
- **Sin verificación de correo ni recuperación de contraseña.** Requieren un proveedor de correo, todavía sin decidir. Mientras tanto, un administrador restablece accesos con `npm run admin:create`.

## 6. Lista de comprobación para producción

1. Servir la web detrás de un proxy inverso con HTTPS (nginx, Caddy…) que añada la IP real a `X-Forwarded-For`. Con varios proxies encadenados, poner `TRUSTED_PROXY_HOPS` al número de proxies.
2. Definir `NEXT_PUBLIC_SITE_URL` con la URL pública **antes** de `npm run build`: se incrusta en el build y afecta a las canónicas, al sitemap y a Open Graph.
3. Quitar `ADMIN_EMAIL`, `ADMIN_USERNAME` y `ADMIN_PASSWORD` del entorno tras el primer arranque.
4. Mantener `OFFICIAL_MEDIA=off` mientras no se resuelvan los derechos de imagen.
5. Permisos del directorio `data/`: solo el usuario del proceso. Copias de seguridad periódicas de `data/hub.db` (ver `docs/ROADMAP.md`, P1-9).
6. Activar en GitHub el escaneo de secretos con *push protection* y Dependabot.

## 7. Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| Enlaces en Markdown: `/\x`, `/\\x`, `/a\b`, `//x` (deben quedar como texto) y `/mapa`, `/garaje/comparar?v=a&v=b`, `#seccion`, `https://…` (deben enlazar) | 8/8 correctos |
| *Fuzzer* XSS de Markdown (18 cargas: `<script>`, `onerror`, `javascript:`, `data:`, comillas, nulos…) | 0 salidas peligrosas |
| IP del cliente: sin proxy, 1 proxy con cabecera falseada, 2 proxies con `TRUSTED_PROXY_HOPS=2`, valores inválidos, sin cabeceras | 7/7 correctos |
| Límite por cuenta | 10 permitidos, el 11.º bloqueado |
| Tiempo de inicio de sesión: correo inexistente frente a contraseña errónea | 28,5 ms frente a 31,7 ms (antes: unos 0 ms frente a 30 ms) |
| Borrado de sesiones al cambiar la contraseña (copia de la base) | Se conservan la sesión actual y las de otros usuarios; se borran las demás del usuario |
| Rutas protegidas sin sesión (`/perfil`, `/bienvenida`, `/comunidad/nuevo`, `/admin`, `/admin/contenido`, `/admin/usuarios`) | 307 a `/entrar` |
| `tsc --noEmit` y `next build` | Sin errores ni avisos |
