#!/usr/bin/env node
/**
 * Genera docs/RESOURCE_AUDIT.md a partir de datos reales (no a mano):
 *  - data/resource-audit.json   (scripts/audit-resources.mjs: medición y SHA-256 de cada fichero)
 *  - src/lib/assets/registry.json (scripts/build-asset-registry.mjs: categoría, procedencia, licencia, uso)
 *  - data/hub.db + src/**        (qué recursos usa de verdad la web)
 *
 *   node scripts/write-resource-audit-doc.mjs
 *
 * Solo lectura sobre los originales. Reescribe únicamente docs/RESOURCE_AUDIT.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const ROOT = process.cwd();
const audit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/resource-audit.json'), 'utf8'));
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/assets/registry.json'), 'utf8'));
const byPath = new Map(registry.map((a) => [a.path, a]));

// ── Uso real: identificadores citados en el código o guardados en la base de datos ──
function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(f)) out.push(p);
  }
  return out;
}
const code = walk(path.join(ROOT, 'src')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const db = new DatabaseSync(path.join(ROOT, 'data/hub.db'), { readOnly: true });
const dbText = JSON.stringify(db.prepare('SELECT image_asset, data FROM entries').all());
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const DERIVED = {
  'brand-original-primary': 'Derivados de marca (scripts/build-brand.mjs)',
  'brand-original-sheet': 'Variantes secundarias (scripts/split-logo-sheet.mjs)',
  'leonida-map-poster-printable': 'Teselas del mapa interactivo (scripts/build-map-tiles.mjs)',
};
function usage(a) {
  if (a.allowedUse === 'excluded') return 'Excluido';
  if (DERIVED[a.id]) return DERIVED[a.id];
  const re = new RegExp(`['"\`]${esc(a.id)}['"\`]|\\\\"${esc(a.id)}\\\\"`);
  const inCode = re.test(code);
  const inDb = re.test(dbText);
  if (inCode && inDb) return 'Web (código y contenido)';
  if (inCode) return 'Web (código)';
  if (inDb) return 'Web (contenido)';
  return 'Disponible, sin usar';
}

const fmtBytes = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : b >= 1024 ? `${(b / 1024).toFixed(1)} KB` : `${b} B`);
const total = audit.reduce((s, f) => s + f.bytes, 0);
const dupes = (() => {
  const m = new Map();
  for (const f of audit) m.set(f.sha256, [...(m.get(f.sha256) ?? []), f.path]);
  return [...m.values()].filter((v) => v.length > 1);
})();

const count = (rows, key) => {
  const o = {};
  for (const r of rows) o[key(r)] = (o[key(r)] ?? 0) + 1;
  return Object.entries(o).sort((a, b) => b[1] - a[1]);
};
const table = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

const folders = {};
for (const f of audit) {
  const top = f.path.includes('/') ? f.path.split('/')[0] + '/' : f.path;
  folders[top] ??= { n: 0, b: 0 };
  folders[top].n++;
  folders[top].b += f.bytes;
}

const NON_IMAGE_NOTES = {
  'GTA_VI_HUB_RESOURCE_STARTER/': 'Kit de arranque: documentación, esquemas JSON y tres CSV de ejemplo (una fila de ejemplo cada uno, sin datos reales del juego).',
  'recursos/': 'Seis ficheros de texto con una URL cada uno (uno vacío). Son referencias, no recursos.',
  'README.md': 'Documentación del proyecto.',
  'tsconfig.tsbuildinfo': 'Caché de compilación de TypeScript (no es un recurso).',
};

const withUse = registry.map((a) => ({ ...a, use: usage(a) }));
const useCounts = count(withUse, (a) => a.use);

const LABEL = {
  'editorial-gated': 'Editorial, condicionado a OFFICIAL_MEDIA',
  brand: 'Marca propia',
  excluded: 'Excluido',
  'rockstar-official': 'Oficial de Rockstar',
  'gta6hub-brand': 'Marca GTA6HUB',
  unknown: 'Desconocida',
  'pending-rights': 'Derechos pendientes',
  approved: 'Aprobado',
};

const today = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD en hora local
let md = `# Auditoría de recursos

> Documento **generado** por \`scripts/write-resource-audit-doc.mjs\` el ${today} a partir de \`data/resource-audit.json\`, \`src/lib/assets/registry.json\` y la base de datos. No se edita a mano: si cambian los recursos, vuelve a ejecutar \`node scripts/audit-resources.mjs\`, \`node scripts/build-asset-registry.mjs\` y este script.

## Método

1. **Recorrido recursivo** de todo el repositorio, excepto el código y los directorios generados (\`node_modules\`, \`.next\`, \`src\`, \`data\`, \`public\`, \`scripts\`, \`docs\`). Nada se movió, renombró ni sobrescribió.
2. **Medición de cada fichero** con sharp: formato, tamaño, resolución y canal alfa. En los PNG con alfa se comprueba además si la transparencia se usa de verdad (alfa de las esquinas y proporción de píxeles transparentes): un canal alfa presente pero opaco no se declara como transparente.
3. **SHA-256 de cada fichero** para detectar duplicados exactos.
4. **Clasificación** en el registro central (\`src/lib/assets/registry.json\`): identificador estable, categoría, tipo, procedencia, propietario, fuente, licencia, uso permitido, estado de revisión y crédito.
5. **Uso real**: un recurso cuenta como usado si su identificador aparece en el código o en el contenido de la base de datos, o si es el original del que salen derivados (marca y teselas del mapa).

## Resumen

${table(
  ['Dato', 'Valor'],
  [
    ['Ficheros auditados', String(audit.length)],
    ['Peso total', `${fmtBytes(total)} (${total.toLocaleString('es-ES')} bytes)`],
    ['Imágenes', String(audit.filter((f) => f.width).length)],
    ['Duplicados exactos (mismo SHA-256)', dupes.length ? dupes.map((d) => d.join(' = ')).join('; ') : '0'],
    ['Recursos en el registro', String(registry.length)],
    ['Recursos usados en la web (directamente o mediante derivados)', String(withUse.filter((a) => a.use.startsWith('Web') || DERIVED[a.id]).length)],
    ['Recursos excluidos', String(withUse.filter((a) => a.use === 'Excluido').length)],
    ['Recursos disponibles sin usar', String(withUse.filter((a) => a.use === 'Disponible, sin usar').length)],
  ],
)}

### Por carpeta

${table(
  ['Carpeta', 'Ficheros', 'Peso', 'Notas'],
  Object.entries(folders).map(([k, v]) => [`\`${k}\``, String(v.n), fmtBytes(v.b), NON_IMAGE_NOTES[k] ?? (k.startsWith('LOGOS') ? 'Originales de la marca GTA6HUB (y una ilustración excluida).' : 'Material oficial de Rockstar Games (galería de prensa de GTA VI).')]),
)}

### Por formato

${table(['Extensión', 'Ficheros'], count(audit, (f) => f.ext).map(([k, v]) => [`\`${k}\``, String(v)]))}

### Registro: tipo, categoría, uso permitido y estado

${table(['Tipo', 'Recursos'], count(registry, (a) => a.kind).map(([k, v]) => [k, String(v)]))}

${table(['Categoría', 'Recursos'], count(registry, (a) => a.category).map(([k, v]) => [k, String(v)]))}

${table(['Uso permitido', 'Recursos'], count(registry, (a) => a.allowedUse).map(([k, v]) => [LABEL[k] ?? k, String(v)]))}

${table(['Procedencia', 'Recursos'], count(registry, (a) => a.provenance).map(([k, v]) => [LABEL[k] ?? k, String(v)]))}

${table(['Estado de revisión', 'Recursos'], count(registry, (a) => a.reviewStatus).map(([k, v]) => [LABEL[k] ?? k, String(v)]))}

### Uso en la web

${table(['Uso', 'Recursos'], useCounts.map(([k, v]) => [k, String(v)]))}

## Permisos y decisiones

- **Material oficial de Rockstar Games (${registry.filter((a) => a.provenance === 'rockstar-official').length} imágenes).** Descargado de la galería de prensa oficial (rockstargames.com/VI/media). La galería no publica una licencia explícita de redistribución para publicaciones digitales, así que todo este material está marcado \`editorial-gated\` / \`pending-rights\`. **Solo se muestra si \`OFFICIAL_MEDIA=on\`**; con \`off\` (valor por defecto de \`.env.example\`) la web oculta las imágenes y las teselas del mapa y muestra estados editoriales limpios. Antes de publicar en producción hay que confirmar el uso con Rockstar/Take-Two o aceptar el riesgo por escrito. Siempre se acredita «Imagen: Rockstar Games» y nunca se superpone la marca GTA6HUB sobre estas imágenes.
- **Excluidos (${registry.filter((a) => a.allowedUse === 'excluded').length}).** Los ${registry.filter((a) => a.allowedUse === 'excluded' && a.provenance === 'rockstar-official').length} fondos «With_Logos» llevan logotipos de Rockstar/GTA VI impresos: no se usan como imagen editorial. \`LOGOS_GTA/imagen_secundaria_chula.png\` reproduce el estilo del logotipo «VI» de Rockstar y su autoría es desconocida: usarlo como marca propia induciría a confusión.
- **Marca GTA6HUB (2 originales).** \`LOGOS_GTA/IMAGEN_PRINCIPAL.png\` y \`LOGOS_GTA/logos_secunadrios.png\`, aportados por el propietario del proyecto. Intactos; los derivados están en \`public/assets/brand/\` (ver \`docs/BRAND_ASSET_INVENTORY.md\`).
- **Kit de arranque** (\`GTA_VI_HUB_RESOURCE_STARTER/\`). Sus CSV solo contienen una fila de ejemplo cada uno: no se importó ninguna como dato real. Sus esquemas inspiraron los esquemas zod de \`src/lib/entry-schema.ts\` (precisión de coordenadas, escala de estadísticas, procedencia).
- **Enlaces de \`recursos/\`.** GTABase prohíbe expresamente copiar o extraer su base de datos: no se ha extraído nada. Leonida Waypoint, GTA Rookie y Six Intel HQ no publican una licencia de reutilización compatible: se consideran referencias de investigación, no fuentes de importación. El enlace a la galería oficial de Rockstar es la fuente de las capturas ya presentes (no se volvió a descargar nada).

## Inventario completo

Columnas: ruta, formato, peso, resolución, alfa (\`sí\` solo si hay transparencia real), categoría, procedencia, uso en la web y licencia resumida.

${table(
  ['Ruta', 'Formato', 'Peso', 'Resolución', 'Alfa', 'Categoría', 'Procedencia', 'Uso', 'Licencia'],
  audit
    .slice()
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((f) => {
      const a = byPath.get(f.path);
      const alpha = !f.width ? '—' : f.hasAlpha ? (f.transparentRatio > 0.01 || (f.cornerAlpha ?? 255) < 10 ? 'sí' : 'canal opaco') : 'no';
      const lic = a
        ? a.allowedUse === 'brand'
          ? 'Marca GTA6HUB (propietario del proyecto)'
          : a.provenance === 'unknown'
            ? 'Autoría desconocida'
            : '© Rockstar Games / Take-Two; sin licencia explícita de redistribución'
        : '—';
      return [
        `\`${f.path}\``,
        f.format ?? f.ext.replace('.', ''),
        fmtBytes(f.bytes),
        f.width ? `${f.width}×${f.height}` : '—',
        alpha,
        a ? a.category : 'documento',
        a ? (LABEL[a.provenance] ?? a.provenance) : 'Proyecto',
        a ? usage(a) : (NON_IMAGE_NOTES[f.path.split('/')[0] + '/'] ?? NON_IMAGE_NOTES[f.path] ? 'Referencia / documentación' : '—'),
        lic,
      ];
    }),
)}
`;

fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/RESOURCE_AUDIT.md'), md);
console.log(`docs/RESOURCE_AUDIT.md · ${audit.length} ficheros · ${registry.length} recursos en el registro`);
console.log(useCounts.map(([k, v]) => `${k}: ${v}`).join('\n'));
