# Hoja de ruta

Fecha: 2026-12-05. Prioridades:

- **P0:** seguridad o integridad, inmediato.
- **P1:** necesario antes de un lanzamiento público.
- **P2:** mejora importante.
- **P3:** pulido.

«Hecho» indica que se implementó y probó en la fase 4.0. La fase 5.0 (mapa completo y rediseño editorial) añade la sección «5.0» al final.

## P0

| ID | Problema | Fichero | Solución | Riesgo del cambio | Prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| P0-1 | Enlaces `/\dominio` en comentarios y publicaciones abren otro dominio con aspecto de enlace interno | `src/lib/markdown.ts` | Rechazar `\` y `//` al inicio de las rutas internas | Bajo: solo afecta a URL con `\`, que no son rutas válidas del sitio | 8 casos de enlace + *fuzzer* de 18 cargas | **Hecho** |
| P0-2 | Límite de inicio de sesión eludible falseando `X-Forwarded-For` | `src/lib/rate-limit.ts`, `src/app/actions/auth.ts` | IP del último proxy de confianza (`TRUSTED_PROXY_HOPS`) y límite por cuenta (10 cada 15 min) | Bajo. Detrás de varios proxies sin configurar `TRUSTED_PROXY_HOPS`, todos los clientes compartirían la IP del proxy intermedio (límite demasiado estricto, nunca más laxo) | 7 casos de IP + límite por cuenta | **Hecho** |
| P0-3 | El resumen del panel dependía solo de la guarda del layout | `src/app/admin/page.tsx` | `requirePermission('admin.access')` en la página | Nulo | `/admin` sin sesión → 307; `tsc` | **Hecho** |
| P0-4 | Sin CSP ni HSTS | `next.config.ts` | CSP de base solo con el propio dominio, HSTS en producción, COOP | Medio: una CSP mal ajustada rompe recursos. Mitigado: todo es del propio dominio y se probó en el build de producción | Mapa, búsqueda, comparador y fichas sin infracciones en consola | **Hecho** |

## P1

| ID | Problema | Fichero | Solución | Riesgo del cambio | Prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| P1-1 | Enumeración de cuentas por el tiempo de respuesta del inicio de sesión | `src/lib/passwords.ts`, `src/app/actions/auth.ts` | Cálculo scrypt también para correos inexistentes | Nulo (unos 30 ms más en intentos fallidos) | 28,5 frente a 31,7 ms | **Hecho** |
| P1-2 | Cambiar la contraseña no cerraba otras sesiones y no tenía límite | `src/app/actions/auth.ts`, `src/lib/auth.ts`, `src/app/perfil/ProfileForms.tsx` | `revokeOtherSessions()`, 5 intentos cada 15 min y aviso | Bajo: el usuario se desconecta en sus otros dispositivos (es lo esperado) | Prueba SQL en una copia de la base | **Hecho** |
| P1-3 | Revalidación de caché con una ruta enviada por el cliente | `src/app/actions/community.ts` | Ruta calculada en el servidor | Bajo | `tsc`; revisión del flujo | **Hecho** |
| P1-4 | Canónica global hacia la portada heredada por 404, acceso y búsqueda | `src/app/layout.tsx` | Quitarla del layout | Nulo: las páginas indexables tienen la suya | HTML de `/`, `/no-existe`, `/entrar` | **Hecho** |
| P1-5 | Categorías vacías indexables | `src/app/{guias,noticias}/categoria/[slug]/page.tsx`, `src/lib/content.ts` | `noindex, follow` mientras estén vacías | Nulo | 3 vacías → `noindex`; 3 con contenido → indexables | **Hecho** |
| P1-6 | Paginación: canónica a la primera página y páginas vacías con 200 | `src/app/noticias/page.tsx`, `src/app/noticias/categoria/[slug]/page.tsx`, `src/app/noticias/NewsIndex.tsx` | Canónica propia por página y 404 fuera de rango | Bajo | `?pagina=2` y `?pagina=99` → 404 con 8 noticias | **Hecho** |
| P1-7 | `Host: localhost` en `robots.txt` | `src/app/robots.ts` | Quitar la directiva | Nulo | `robots.txt` | **Hecho** |
| P1-8 | **Datos legales del titular** sin completar | `src/app/aviso-legal/page.tsx`, `src/app/privacidad/page.tsx` | Rellenar nombre o razón social, NIF, domicilio, correo y responsable del tratamiento | Nulo técnico; legal si se publica sin ellos | Lectura de las dos páginas | **Pendiente: datos del titular** |
| P1-9 | **Sin copias de seguridad** de la base SQLite | `scripts/` (nuevo), README | Script de copia en caliente (`VACUUM INTO` con fecha, conservando N copias), tarea programada y procedimiento de restauración documentado | Bajo: solo lee la base | Copia, restauración en una base temporal y comparación de recuentos | Pendiente |
| P1-10 | **Revisión visual del área con sesión** (perfil, bienvenida, nueva publicación, panel) | — | El titular inicia sesión y la revisa, o autoriza una cuenta de prueba local | Nulo | Capturas a 375 y 1440 px | **Pendiente: sesión del titular** |
| P1-11 | `NEXT_PUBLIC_SITE_URL` se incrusta en el build: si falta, canónicas y sitemap apuntan a localhost | Proceso de despliegue | Definirla antes de `npm run build` (documentado en README y en SECURITY_AUDIT §6) | Nulo | `curl /sitemap.xml` en producción | Pendiente (despliegue) |

## P2

| ID | Problema | Fichero | Solución | Riesgo | Prueba |
| --- | --- | --- | --- | --- | --- |
| P2-1 | `script-src 'unsafe-inline'` en la CSP | `src/proxy.ts` (nuevo), `next.config.ts` | Nonce por petición en el proxy de Next | Medio: si falta el nonce en un script, la página no hidrata | Todas las páginas en producción sin infracciones; hidratación correcta |
| P2-2 | El registro revela si un correo existe | `src/app/actions/auth.ts` | Verificación del correo: respuesta genérica y enlace por email | Medio: depende del proveedor de correo | Registro con un correo existente y uno nuevo: misma respuesta |
| P2-3 | Sin correo saliente (recuperar contraseña, verificar el registro) | `src/lib/mail.ts` (nuevo) | Proveedor transaccional elegido por el titular, con credenciales reales solo en el entorno | Medio | Flujo completo en un entorno de pruebas del proveedor |
| P2-4 | Limitador en memoria (se pierde al reiniciar; no sirve con varios procesos) | `src/lib/rate-limit.ts` | Tabla SQLite con ventana deslizante y limpieza periódica | Bajo | Límites tras un reinicio; prueba de carga ligera |
| P2-5 | `/og` genera una imagen por cada título distinto | `src/app/og/route.tsx` | Aceptar solo títulos de páginas existentes (firma HMAC o identificador) o limitar por IP | Bajo | Título arbitrario → 404 o límite; los títulos reales siguen funcionando |
| P2-6 | Tipografías: 201 KB en 6 ficheros | `src/app/layout.tsx` | Reducir IBM Plex Sans a 400/600 + cursiva tras revisar dónde se usan 500 y 700 | Medio (visual) | Capturas antes y después; peso de las fuentes |
| P2-7 | Estadísticas de vehículos vacías | Panel → vehículos | Medirlas en partida con un método documentado (escala y condiciones ya modeladas) | Nulo técnico. **No inventar valores** | Cada valor con método y fecha |
| P2-8 | Contenido que requiere el juego: coleccionables, misiones, gasolineras, restaurantes, calibración del mapa y los 15 lugares sin posición | Panel, `src/lib/seed/` | Verificación en partida; precisión «exacta» solo con coordenada medida; nivel «Identificado visualmente» solo con captura propia | Nulo técnico. No inventar coordenadas | Cada punto con su procedencia, precisión y nivel de evidencia |
| P2-9 | Fichas del mapa con poco texto, todas indexables (ahora 186 en el sitemap; las de la web oficial ya tienen texto propio) | `src/app/mapa/[slug]/page.tsx` | `noindex` en las que solo repiten el rótulo, hasta tener contenido propio | Bajo | Recuento de fichas indexables frente a `noindex` |
| P2-10 | Sin ESLint ni integración continua | `package.json`, `.github/workflows/` | `eslint` + `eslint-config-next`; acción con `typecheck` y `build` | Bajo (dependencias de desarrollo) | La acción pasa en `main` |
| P2-11 | Protección del repositorio | GitHub | Protección de `main`, escaneo de secretos con *push protection*, Dependabot | Nulo | Configuración visible en GitHub |

## P3

| ID | Problema | Solución |
| --- | --- | --- |
| P3-1 | `/api/search` sin límite de frecuencia | Límite ligero por IP (60/min) |
| P3-2 | Casilla del registro de 14×18 px | 20 px, por coherencia visual |
| P3-3 | Aviso de CSS precargado sin usar (Next) | Revisar al actualizar Next; sin efecto visible |
| P3-4 | Espaciado de la imagen OG (Satori no admite WOFF2) | Incluir una TTF de Archivo solo para `/og` |
| P3-5 | Inglés y `hreflang` | Rutas `/en` cuando haya traducciones revisadas |
| P3-6 | Etiqueta «rumor» | Solo si cambia la política editorial: migración que amplíe el `CHECK` de `verification`, sin borrar datos |
| P3-7 | Analítica | Si el titular la quiere: sin cookies y autoalojada, actualizando la página de privacidad |
| P3-8 | Página de error de servidor | Revisión visual forzando un error en desarrollo |

## 5.0

| ID | Tarea | Estado |
| --- | --- | --- |
| 5-1 | Inventario completo del póster oficial (aguas, carreteras, subdivisiones de condado, rótulos que faltaban) | **Hecho**: 48 entradas nuevas |
| 5-2 | Lugares nombrados en la web oficial (ediciones, GTA+, «Cosas de Leónida», galería) | **Hecho**: 24 entradas (9 con posición de zona, 15 sin posición) |
| 5-3 | Cinco niveles de evidencia, filtro y leyenda | **Hecho** |
| 5-4 | Agrupación de marcadores, enlaces profundos con filtros, hoja móvil, ficha ampliada | **Hecho** |
| 5-5 | Quitar la estética de terminal (monoespaciada, «expediente», códigos) | **Hecho**; la monoespaciada queda solo para código, atajos de teclado y campos técnicos del panel |
| 5-6 | Datos de mapas comunitarios | Pendiente: comprobar licencia o pedir permiso; entrarían como «Identificación comunitaria» |
| 5-7 | Delimitación de Leonida Keys | Pendiente: el póster no dibuja el límite de la región |
| 5-8 | Revisión visual del panel con sesión tras el cambio tipográfico | **Pendiente: sesión del titular** (igual que P1-10) |
