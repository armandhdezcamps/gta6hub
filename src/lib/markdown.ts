/**
 * Renderizador Markdown restringido y seguro (isomórfico: servidor y editor del admin).
 * Todo el texto se escapa antes de aplicar formato; no se admite HTML crudo.
 *
 * Bloques: ## / ### títulos, párrafos, listas (- y 1.), > cita, --- separador,
 *          :::spoiler Título … :::   (bloque plegable)
 *          :::nota … :::             (nota editorial)
 * En línea: **negrita**, *cursiva*, `código`, [texto](url)
 */

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderOptions {
  /** Contenido de usuarios: sin títulos y enlaces con rel="ugc nofollow". */
  ugc?: boolean;
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw: string): string | null {
  const url = raw.replace(/&amp;/g, '&');
  if (/^https?:\/\/[^\s]+$/i.test(url)) return url;
  // Rutas internas. Se rechaza cualquier «\»: los navegadores leen «/\dominio» como «//dominio» (enlace externo disfrazado).
  if (/^\/(?![/\\])[^\s\\]*$/.test(url)) return url;
  if (/^#[\w-]+$/.test(url)) return url;
  return null;
}

function inline(raw: string, opts: RenderOptions): string {
  let s = escapeHtml(raw);
  const codes: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_, c: string) => {
    codes.push(`<code>${c}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, text: string, href: string) => {
    const url = safeUrl(href);
    if (!url) return text;
    const external = /^https?:/i.test(url);
    const rel = [external ? 'noopener noreferrer' : '', opts.ugc ? 'ugc nofollow' : ''].filter(Boolean).join(' ');
    return `<a href="${escapeHtml(url)}"${external ? ' target="_blank"' : ''}${rel ? ` rel="${rel}"` : ''}>${text}</a>`;
  });
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
  return s;
}

interface Ctx {
  toc: TocItem[];
  ids: Set<string>;
  opts: RenderOptions;
}

function uniqueId(base: string, ids: Set<string>) {
  let id = base || 'seccion';
  let n = 2;
  while (ids.has(id)) id = `${base}-${n++}`;
  ids.add(id);
  return id;
}

function renderBlocks(lines: string[], ctx: Ctx): string {
  const out: string[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '), ctx.opts)}</p>`);
      para = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flush();
      continue;
    }

    const fence = trimmed.match(/^:::(spoiler|nota)\s*(.*)$/);
    if (fence) {
      flush();
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i++]);
      const body = renderBlocks(inner, ctx);
      if (fence[1] === 'spoiler') {
        const title = fence[2] ? inline(fence[2], ctx.opts) : 'Mostrar contenido';
        out.push(
          `<details class="md-spoiler"><summary><span class="md-spoiler__tag">Spoiler</span> ${title}</summary><div class="md-spoiler__body">${body}</div></details>`,
        );
      } else {
        out.push(`<aside class="md-note">${body}</aside>`);
      }
      continue;
    }

    const heading = trimmed.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flush();
      const text = heading[2].trim();
      if (ctx.opts.ugc) {
        out.push(`<p><strong>${inline(text, ctx.opts)}</strong></p>`);
        continue;
      }
      const level = heading[1].length as 2 | 3;
      const id = uniqueId(slugify(text), ctx.ids);
      ctx.toc.push({ id, text, level });
      out.push(`<h${level} id="${id}">${inline(text, ctx.opts)}</h${level}>`);
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      flush();
      out.push('<hr />');
      continue;
    }

    if (trimmed.startsWith('>')) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      i--;
      out.push(`<blockquote>${renderBlocks(quote, ctx)}</blockquote>`);
      continue;
    }

    const ul = /^[-*]\s+/;
    const ol = /^\d+[.)]\s+/;
    if (ul.test(trimmed) || ol.test(trimmed)) {
      flush();
      const ordered = ol.test(trimmed);
      const re = ordered ? ol : ul;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(re, ''));
        i++;
      }
      i--;
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map((it) => `<li>${inline(it, ctx.opts)}</li>`).join('')}</${tag}>`);
      continue;
    }

    para.push(trimmed);
  }
  flush();
  return out.join('\n');
}

export function renderMarkdown(src: string, opts: RenderOptions = {}): { html: string; toc: TocItem[] } {
  const ctx: Ctx = { toc: [], ids: new Set(), opts };
  const html = renderBlocks(src.replace(/\r\n?/g, '\n').split('\n'), ctx);
  return { html, toc: ctx.toc };
}

export function plainText(src: string): string {
  return src
    .replace(/^:::.*$/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[>\-*]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readingMinutes(src: string): number {
  const words = plainText(src).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
