# Auditoría de producto

> **Actualización 5.0 (2026-12-05):** el mapa pasa de 114 a 186 lugares (171 con marcador y 15 sin posición publicada), con nuevas categorías (aguas, carreteras, ocio, lugares de los personajes) y garajes, tiendas y actividades que nombra la web oficial. Las cifras de 114 de este documento son las de la auditoría 4.0. Detalle actual en [`LEONIDA_MAP_AUDIT.md`](LEONIDA_MAP_AUDIT.md).

Fecha: 2026-12-05. Punto de partida: `cd5201d` (publicado en GitHub). Esta fase no reconstruye nada. Audita el producto, corrige lo urgente (P0/P1) y deja el resto priorizado en [`ROADMAP.md`](ROADMAP.md).

Auditorías de detalle:

- [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md)
- [`SEO_AUDIT.md`](SEO_AUDIT.md) (incluye rendimiento)
- [`VISUAL_AUDIT.md`](VISUAL_AUDIT.md)
- Cambios: [`CHANGELOG.md`](CHANGELOG.md)

## 1. Qué es hoy GTA6HUB

Publicación editorial independiente en español sobre GTA VI. Next.js 16 (App Router), React 19, SQLite (`node:sqlite`, FTS5) y Leaflet. Sin dependencias externas en ejecución: ni analítica, ni CDN de terceros, ni fuentes remotas.

| Sección | Contenido publicado | Procedencia y honestidad |
| --- | --- | --- |
| Mapa | 114 lugares: 107 con precisión «aproximada» (rótulo) y 7 de «zona». Ninguno se presenta como exacto | Rótulos del póster oficial de Leónida. Las categorías que requieren comprobación en partida (coleccionables, misiones, tiendas, gasolineras, garajes, restaurantes, actividades, secretos) están vacías y la web lo indica |
| Garaje | 7 vehículos con nombre oficial | **Sin estadísticas**: el campo `stats` está vacío en los 7, con escala y condiciones de medida preparadas. El comparador solo compara datos medidos en la misma escala; hoy compara fabricante, tipo, edición y forma de obtenerlo |
| Personajes | 8 (2 protagonistas, 6 secundarios), 12 relaciones | Cada una de las 12 relaciones lleva su fuente. Ninguna relación ni dato argumental sin documentar |
| Noticias | 8 (7 «Oficial», 1 «Análisis») | Las 8 son verificación «Oficial»: comunicados de Rockstar o, en el análisis, una cronología construida solo con ellos. No se publican rumores (política en `/metodologia`) |
| Secretos | 8 (6 «Oficial», 2 «Teoría») | Las teorías llevan su etiqueta visible y no se presentan como hechos |
| Guías | 3, todas sin spoilers | Consejos, localizaciones y progreso. Las categorías de misiones y coleccionables están vacías hasta poder verificarlas en partida |
| Comunidad | 0 publicaciones | Publicaciones, comentarios, votos y denuncias con moderación |
| Herramientas | Marcas, favoritos y checklist | Funcionan sin cuenta (en el navegador) y se fusionan con la cuenta al registrarse |

**Niveles de verificación** del modelo: `official`, `ingame`, `community`, `theory` y `pending`, cada uno con su etiqueta visible. No existe un nivel «rumor» porque la política editorial no publica rumores. Si algún día se cubren, hará falta una etiqueta propia; ver ROADMAP, P3-6.

## 2. Documentación frente a código

| Afirmación en la documentación | Comprobación en el código o en la base |
| --- | --- |
| 114 puntos del mapa, ninguno exacto (README) | Correcto: 107 `approximate` + 7 `area` |
| 7 vehículos sin estadísticas (README) | Correcto: `stats` vacío en los 7 |
| Relaciones de personajes con fuente (README) | Correcto: 12 de 12 |
| `SEED_VERSION` sobrescribe ediciones del panel (README) | Correcto: el sembrado hace *upsert* por `(type, slug, locale)`. La versión actual es la `3` (tabla `meta`) y **no se ha cambiado en esta fase** |
| Migraciones no destructivas | `PRAGMA user_version = 2`. La 002 recrea `entries` copiando los datos, con copia de seguridad previa. **Esta fase no añade migraciones** |
| «Cabeceras de seguridad básicas; falta la política de contenido» (README, Pendiente) | Era cierto. **Ahora hay CSP de base y HSTS**; el README está actualizado |
| Datos estructurados `ProfilePage` en personajes (README) | Correcto |
| «Los 404 devuelven el código 404 real» (README) | Correcto. Además, la paginación fuera de rango ahora también devuelve 404 |

**Discrepancias corregidas en el código** (no en la documentación):

- la canónica global hacia la portada (SEO1);
- las categorías vacías indexables (SEO2);
- la guarda del resumen del panel (S3).

## 3. Funcionalidad real

| Función | Estado | Observación |
| --- | --- | --- |
| Búsqueda instantánea | Funciona | FTS5 con resaltado y teclado. Comprobada con la CSP nueva |
| Mapa | Funciona | Leaflet con `CRS.Simple`, 114 marcadores, teselas propias. En el móvil el menú queda por encima (corregido en 3.0) |
| Comparador | Funciona | Hasta varios vehículos por URL (`?v=…&v=…`). Canónica a la URL limpia |
| Cuentas | Funciona | Registro, inicio de sesión, perfil, cambio de contraseña (ahora cierra las demás sesiones) |
| Comunidad | Funciona | Publicar, comentar, votar y denunciar, con límites por usuario |
| Panel | **Sin revisión visual** | Guardas revisadas en el código y sin sesión (307). La revisión navegando queda pendiente (VISUAL_AUDIT §4) |
| Recuperar contraseña o verificar el correo | **No existe** | Requiere un proveedor de correo |

## 4. Pendientes que pide el encargo

| Tema | Estado | Qué falta y de quién depende |
| --- | --- | --- |
| Datos legales | Marcados como pendientes en `/aviso-legal` y `/privacidad` | **El titular**: nombre o razón social, NIF, domicilio y correo (LSSI-CE, art. 10). No se inventan |
| Privacidad y cookies | Página publicada. Una sola cookie técnica (`hub_session`), sin seguimiento: no necesita banner de consentimiento | Responsable del tratamiento y contacto (titular) |
| CSP | **Base aplicada** | Nonces para quitar `'unsafe-inline'` de los scripts (P2) |
| Correo | No hay | Elegir un proveedor transaccional (titular). Después: recuperación de contraseña, verificación del registro y aviso de moderación |
| Internacionalización | Las entradas guardan `locale` | Rutas `/en`, `hreflang` y traducción revisada (P3) |
| Analítica | No hay; «Lo más leído» usa un contador propio | Si se quiere, una analítica sin cookies y autoalojada. Implicaría actualizar la página de privacidad (decisión del titular) |
| Escalabilidad de SQLite | Una instancia, modo WAL | Suficiente para una publicación editorial con tráfico moderado en un solo servidor. Para varias réplicas: Postgres y un limitador compartido. Antes: copias de seguridad (P1-9) |
| Estadísticas de vehículos | Vacías, con escala y condiciones preparadas | Medirlas en partida con un método documentado (P2). No se inventan |
| Verificación en partida | Coleccionables, misiones, calibración del mapa | Trabajo editorial con el juego (P2). Hasta entonces, las secciones lo dicen |

## 5. Alojamiento

SQLite y los derivados de imagen viven en disco. **Hace falta un servidor con disco persistente:**

- un **VPS** con Node 24+, un proxy inverso con HTTPS (nginx o Caddy) y un gestor de procesos (systemd o similar);
- o una plataforma de contenedores **con volumen persistente montado en `data/`**, por ejemplo Fly.io con volumen o Railway con volumen, en **una sola instancia**.

**No sirven tal cual** las plataformas sin disco persistente, como Vercel o Netlify en modo *serverless*: la base de datos se perdería en cada despliegue o reinicio. Usarlas exigiría una base de datos gestionada y un almacenamiento de objetos, que es un cambio de arquitectura.

Requisitos del despliegue: [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md), §6.
