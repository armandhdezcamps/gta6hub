# Registro de cambios

## 4.0: auditoría de producto (2026-12-05, sin commit)

Auditoría completa (producto, visual, seguridad, SEO y rendimiento) y correcciones P0/P1. Sin cambios de diseño, de esquema de base de datos ni de `SEED_VERSION`, y sin dependencias nuevas.

### Seguridad

- **Markdown:** las rutas internas ya no admiten `\` ni empiezan por `//` o `/\`. Evita enlaces externos disfrazados de internos en comentarios y publicaciones (`src/lib/markdown.ts`).
- **Limitador:** la IP sale del último proxy de confianza, no del primer valor de `X-Forwarded-For`, que elige el cliente. Nueva variable opcional `TRUSTED_PROXY_HOPS` (`src/lib/rate-limit.ts`).
- **Inicio de sesión:**
  - límite por cuenta de 10 intentos cada 15 minutos, además del límite por conexión;
  - el mismo cálculo scrypt para correos inexistentes, para no revelar qué cuentas existen (`src/app/actions/auth.ts`, `src/lib/passwords.ts`).
- **Cambio de contraseña:** cierra las demás sesiones del usuario y admite 5 intentos cada 15 minutos (`src/lib/auth.ts`, `src/app/actions/auth.ts`, `src/app/perfil/ProfileForms.tsx`).
- **Panel:** el resumen (`/admin`) comprueba el permiso por sí mismo, como el resto de páginas del panel (`src/app/admin/page.tsx`).
- **Comentarios:** la ruta que se revalida se calcula en el servidor (`src/app/actions/community.ts`).
- **Cabeceras:** `Content-Security-Policy` de base, `Cross-Origin-Opener-Policy` y `Strict-Transport-Security` en producción (`next.config.ts`).

### SEO

- Se quita la canónica global del layout, que hacía que el 404 y las páginas de acceso apuntaran a la portada (`src/app/layout.tsx`).
- Las categorías de guías y noticias sin contenido publicado llevan `noindex, follow` (`hasIndexableEntries` en `src/lib/content.ts`).
- Paginación de noticias: canónica propia por página, «· Página N» en el título y 404 fuera de rango.
- `robots.txt` sin la directiva `Host`.
- Sitemap: las categorías solo entran con contenido que no sea de demostración.

### Documentación

- Nuevos:
  - `docs/PRODUCT_AUDIT.md`;
  - `docs/VISUAL_AUDIT.md`;
  - `docs/SECURITY_AUDIT.md`;
  - `docs/SEO_AUDIT.md`;
  - `docs/ROADMAP.md`;
  - `docs/CHANGELOG.md`.
- Actualizados:
  - README: SEO, pendientes y despliegue;
  - `.env.example`: `TRUSTED_PROXY_HOPS`.

### Comprobaciones

- `tsc --noEmit` y `next build`: sin errores ni avisos (42 páginas).
- 34 rutas públicas → 200; 6 protegidas → 307; 5 inexistentes o fuera de rango → 404.
- Pruebas de enlaces en Markdown, *fuzzer* XSS, extracción de IP, límite por cuenta, tiempos de inicio de sesión y borrado de sesiones.
- CSP sin infracciones en el build de producción: mapa, búsqueda, comparador y fichas.

## Publicación en GitHub (2026-12-05)

- `cd5201d`: licencia MIT para el código y la documentación. La marca GTA6HUB y el material de terceros quedan fuera.
- `dabfd0c`: informe de publicación.
- `3a776fc`: publicación inicial (251 ficheros). Sin secretos, bases de datos ni material de Rockstar. Incluye la corrección del enlace anidado en el estado «imagen no disponible». Detalle en `docs/GITHUB_PREPARATION_AUDIT.md` y `docs/GITHUB_PUBLICATION_REPORT.md`.

## 3.0: reconstrucción (anterior a Git)

Identidad visual, mapa con teselas propias, garaje y comparador, personajes, auditoría de recursos y marca. Detalle en:

- `docs/IMPLEMENTATION_REPORT.md`;
- `docs/BRAND_IMPLEMENTATION_REPORT.md`;
- `docs/RESOURCE_AUDIT.md`.
