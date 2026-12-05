# Informe de publicación en GitHub

Fecha: 2026-12-05. Detalle de la auditoría previa: [`GITHUB_PREPARATION_AUDIT.md`](GITHUB_PREPARATION_AUDIT.md).

## Estado

| Paso | Estado |
| --- | --- |
| Auditoría inicial | **Completada** |
| Protección de información privada | **Completada:** sin secretos en los ficheros publicables |
| `.gitignore` | **Ampliado**, con las reglas previas conservadas |
| README y documentación | **Actualizados** |
| Comprobaciones técnicas | **Superadas**, con un error previo corregido (abajo) |
| Repositorio Git local | **Creado** en la rama `main` |
| Decisiones del titular | Repositorio **público**; material de Rockstar **fuera**; autor del commit con el **correo privado de GitHub** (`…@users.noreply.github.com`, configurado solo en este repositorio) |
| Sesión de GitHub | **Iniciada** con GitHub CLI 2.45.0 (paquete oficial de Ubuntu), protocolo HTTPS. El titular completó el inicio de sesión en el navegador |
| Repositorio remoto previo | No existía: no se sobrescribió nada |
| Commit inicial | **`3a776fc`** «Publicación inicial de GTA6HUB»: 251 ficheros |
| Publicación | **Completada.** Repositorio **público** creado con la descripción indicada y rama `main` subida |
| URL del repositorio | **https://github.com/armandhdezcamps/gta6hub** |
| Rama principal | `main` (rama por defecto en GitHub) |

### Verificación después del push

- **Visibilidad:** `PUBLIC`.
- **Rama por defecto:** `main`.
- **Commit:** el de `main` en GitHub coincide con el local (`3a776fc…`).
- **Contenido:** 251 ficheros en el árbol remoto, la misma cifra que en local.
- **Exclusiones:** ninguna ruta sensible en el árbol remoto (`.env.local`, bases de datos, material de Rockstar, `.claude/`, `node_modules/`), comprobado con la API de GitHub.
- **Este informe** se añadió después en un segundo commit, sin reescribir la historia.

## Archivos excluidos por seguridad o licencia

| Exclusión | Motivo |
| --- | --- |
| `.env.local` y cualquier `.env.*` salvo `.env.example` | Credenciales locales |
| `data/hub.db`, `data/hub.db-shm`, `data/hub.db-wal`, `data/hub-backup-pre-002.db` | Cuentas de usuario, hashes y sesiones; copia de seguridad |
| `data/media-cache/`, `data/map-tiles/` | Derivados de imágenes de Rockstar; se regeneran |
| `GTAVI_Artwork_Wallpapers/`, `GTAVI_Screenshots/` | 284 imágenes de Rockstar (430 MB) sin licencia de redistribución |
| `LOGOS_GTA/imagen_secundaria_chula.png` | Autoría desconocida |
| `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `next-env.d.ts` | Dependencias, compilación y cachés |
| `.claude/` | Configuración local del asistente |
| Claves y certificados (`*.pem`, `*.key`, `id_rsa*`, `id_ed25519*`…) y registros (`*.log`) | Prevención |

## Archivos publicados

**251 ficheros, 6,3 MB:**

| Ruta | Ficheros | Contenido |
| --- | --- | --- |
| `src/` | 179 | Aplicación Next.js |
| `public/` | 32 | Derivados de la marca GTA6HUB |
| `GTA_VI_HUB_RESOURCE_STARTER/` | 9 | Kit de arranque (documentación, esquemas, CSV de ejemplo) |
| `scripts/` | 8 | Auditoría, registro, marca, teselas, verificación, administración |
| `docs/` | 7 | Auditoría de recursos, marca, informes, preparación y publicación |
| `recursos/` | 6 | Enlaces de referencia |
| `LOGOS_GTA/` | 2 | Originales de la marca GTA6HUB |
| `data/` | 1 | `resource-audit.json` (metadatos y SHA-256) |
| Raíz | 7 | `README.md`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `.env.example`, `.gitignore` |

## Problemas encontrados

1. **Error de hidratación sin material oficial.** Ya existía, pero solo aparecía con `OFFICIAL_MEDIA=off`, que es como arranca un clon del repositorio. El estado «imagen no disponible» metía un enlace dentro de las tarjetas-enlace de personajes. **Corregido** con el prop `fallbackLink={false}` en `Photo`, sin cambios de diseño. Detalle en la auditoría, sección 6.
2. **Ruta absoluta del ordenador local** en `docs/IMPLEMENTATION_REPORT.md`. **Sustituida.**
3. **ESLint no está configurado** en el proyecto. No se ha añadido: es una dependencia nueva y una decisión de estilo.
4. **Licencia.** Al publicar, el código no tenía licencia. Después se añadió la **licencia MIT** (`LICENSE`, campo `license` en `package.json`) para el código y la documentación. La marca GTA6HUB y el material de terceros quedan fuera, como explica el README.

## Comprobaciones técnicas

| Comprobación | Resultado |
| --- | --- |
| `tsc --noEmit` | Sin errores |
| `next build` | Sin avisos ni errores: 42 páginas |
| Clon limpio con solo los ficheros preparados y `OFFICIAL_MEDIA=off` | Compila, crea su base de datos y sirve todas las páginas sin errores de consola tras la corrección |
| Rutas | 37 públicas → 200; 4 protegidas → 307; 4 inexistentes o excluidas → 404 |
| Referencias a recursos | Todas existen; ninguna ficha usa un recurso excluido |
| Búsqueda de secretos | Sin secretos; los valores de `.env.local` no aparecen en ningún fichero publicable |
| Enlaces anidados | 0 en las 21 páginas principales |

## Próximos pasos

1. Configurar ESLint (`eslint` + `eslint-config-next`) y una acción de GitHub que ejecute `typecheck` y `build` en cada push.
2. Activar en GitHub la protección de la rama `main`, el escaneo de secretos (*secret scanning* y *push protection*) y Dependabot.
3. Mantener `OFFICIAL_MEDIA=off` en cualquier despliegue público hasta decidir los derechos de imagen.
4. Añadir *topics* al repositorio (`nextjs`, `gta6`, `leaflet`, `spanish`) y, si se despliega, la URL del sitio en la descripción.
