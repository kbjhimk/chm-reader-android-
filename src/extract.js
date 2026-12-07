// 把 CHM 内的 HTML 页转换成一串干净的段落块，便于统一排版、分页、编辑与标注
const DROP = new Set([
  'script', 'style', 'noscript', 'iframe', 'object', 'embed', 'applet', 'link', 'meta',
  'title', 'head', 'input', 'button', 'select', 'textarea', 'svg', 'canvas', 'audio',
  'video', 'map', 'area', 'frameset', 'frame', 'noframes',
]);

const BLOCKISH = new Set([
  'p', 'div', 'section', 'article', 'main', 'header', 'footer', 'aside', 'nav',
  'blockquote', 'pre', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'tr', 'td', 'th',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'center', 'form', 'fieldset', 'address',
  'figure', 'figcaption', 'hr', 'tbody', 'thead', 'caption',
]);

const INLINE_OK = new Set([
  'a', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'code', 'kbd', 'var', 'samp',
  'sub', 'sup', 'span', 'br', 'small', 'mark', 'abbr', 'cite', 'q', 'font',
]);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const norm = (s) => String(s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');

export function textOf(html) {
  return norm(String(html).replace(/<[^>]*>/g, '')).trim();
}

function inline(node, ctx) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { out += esc(norm(n.nodeValue)); continue; }
    if (n.nodeType !== 1) continue;
    const tag = n.tagName.toLowerCase();
    if (DROP.has(tag)) continue;
    if (tag === 'img') {
      const src = n.getAttribute('src') || n.getAttribute('data-src') || '';
      if (!src || /^data:/i.test(src)) continue;
      if (/display\s*:\s*none/i.test(n.getAttribute('style') || '')) continue;
      const iw = parseInt(n.getAttribute('width') || '0', 10);
      const ih = parseInt(n.getAttribute('height') || '0', 10);
      if (iw && ih && iw < 24 && ih < 24) continue;
      const p = ctx.resolvePath(src);
      const url = ctx.resource(p);
      if (url) out += '<img src="' + escAttr(url) + '" alt="">';
      continue;
    }
    if (tag === 'br') { out += ' '; continue; }
    if (tag === 'a') {
      const href = n.getAttribute('href') || '';
      const p = ctx.resolvePath(href);
      out += '<a data-href="' + escAttr(p || '#') + '">' + inline(n, ctx) + '</a>';
      continue;
    }
    if (INLINE_OK.has(tag)) {
      const t = tag === 'font' ? 'span' : tag;
      out += '<' + t + '>' + inline(n, ctx) + '</' + t + '>';
      continue;
    }
    out += inline(n, ctx); // 未知标签：保留内部内容
  }
  return out;
}

function tidy(html) {
  return html
    .replace(/\s+/g, ' ')
    .replace(/<(\w+)><\/\1>/g, '')
    .replace(/^[\s,;:。、]+/, '')
    .trim();
}

function hasBlockChild(el) {
  for (const c of el.children) {
    const t = c.tagName.toLowerCase();
    if (BLOCKISH.has(t) || DROP.has(t)) return true;
  }
  return false;
}

function tableHtml(el, ctx) {
  const rows = [];
  for (const tr of el.querySelectorAll('tr')) {
    const cells = [...tr.children]
      .filter((c) => /^(td|th)$/i.test(c.tagName))
      .map((c) => tidy(inline(c, ctx)));
    if (cells.length && cells.join('')) rows.push('<tr>' + cells.map((c) => '<td>' + c + '</td>').join('') + '</tr>');
  }
  return rows.length ? rows.join('') : '';
}

function walk(el, ctx, out, listCtx) {
  let pending = '';
  const flush = () => {
    const h = tidy(pending);
    pending = '';
    if (h && (textOf(h) || /<img/i.test(h))) out.push({ tag: 'p', html: h });
  };

  for (const n of el.childNodes) {
    if (n.nodeType === 3) { pending += esc(norm(n.nodeValue)); continue; }
    if (n.nodeType !== 1) continue;
    const tag = n.tagName.toLowerCase();
    if (DROP.has(tag)) continue;

    if (/^h[1-6]$/.test(tag)) {
      flush();
      const html = tidy(inline(n, ctx));
      if (textOf(html)) out.push({ tag, html });
      continue;
    }
    if (tag === 'ul' || tag === 'ol') {
      flush();
      walk(n, ctx, out, { type: tag, i: 0 });
      continue;
    }
    if (tag === 'li') {
      flush();
      const ord = listCtx && listCtx.type === 'ol' ? ++listCtx.i : null;
      const blockTag = /^h[1-6]$/.test((n.firstElementChild && n.firstElementChild.tagName) || '')
        ? null
        : 'li';
      const html = tidy(inline(n, ctx));
      if (textOf(html)) out.push({ tag: blockTag || 'li', ord, html });
      for (const c of n.children) {
        const ct = c.tagName.toLowerCase();
        if (ct === 'ul' || ct === 'ol') walk(c, ctx, out, { type: ct, i: 0 });
      }
      continue;
    }
    if (tag === 'pre') {
      flush();
      const raw = n.textContent.replace(/^\n+|\s+$/g, '');
      if (raw.trim()) out.push({ tag: 'pre', html: esc(raw) });
      continue;
    }
    if (tag === 'table') {
      flush();
      const html = tableHtml(n, ctx);
      if (html) out.push({ tag: 'table', html });
      continue;
    }
    if (tag === 'hr') { flush(); out.push({ tag: 'hr', html: '' }); continue; }

    if (tag === 'img' || INLINE_OK.has(tag)) { pending += inline(n, ctx); continue; }

    // 其余块级/未知容器
    if (hasBlockChild(n)) {
      flush();
      walk(n, ctx, out, null);
    } else {
      const html = tidy(inline(n, ctx));
      if (html && (textOf(html) || /<img/i.test(html))) { flush(); out.push({ tag: 'p', html }); }
    }
  }
  flush();
}

function findRoot(doc) {
  let root = doc.body;
  if (!root) return null;
  // 逐层钻进只有一个“内容子元素”的包装层
  for (let guard = 0; guard < 8; guard++) {
    const kids = [...root.children].filter((c) => !DROP.has(c.tagName.toLowerCase()));
    if (kids.length !== 1) break;
    const only = kids[0];
    if (!hasBlockChild(only)) break;
    const outer = textOf(root.innerHTML).length;
    const inner = textOf(only.innerHTML).length;
    if (outer && inner / outer < 0.9) break;
    root = only;
  }
  return root;
}

const NOISE_SEL = [
  '#header', '#footer', '#topTable', '#footerTable',
  '.header', '.footer', '.toolbar', '.breadcrumb',
  '[id$="Header"]', '[id$="Footer"]', '[class$="header"]', '[class$="footer"]',
  '[class*="CollapseAll"]', '[class*="ExpandAll"]',
].join(',');

export function extractBlocks(html, ctx) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll([...DROP].join(',')).forEach((n) => n.remove());
  doc.querySelectorAll(NOISE_SEL).forEach((n) => n.remove());
  const root = findRoot(doc);
  if (!root) return { blocks: [], title: '' };
  const blocks = [];
  walk(root, ctx, blocks, null);
  // 去掉连续重复的空块 & 过短导航残渣
  const cleaned = [];
  const NAV_RE = /^(全部展开|全部折叠|展开全部|折叠全部|(?i:collapse all|expand all|previous topic|next topic)|\s*[·|]+\s*)$/;
  for (const b of blocks) {
    if (NAV_RE.test(textOf(b.html))) continue;
    if (b.tag === 'p' && textOf(b.html).length === 1 && /[·|<>]/.test(textOf(b.html))) continue;
    const prev = cleaned[cleaned.length - 1];
    if (prev && prev.tag === b.tag && prev.html === b.html && b.tag !== 'li') continue;
    cleaned.push(b);
  }
  const titleEl = doc.querySelector('title');
  return { blocks: cleaned, title: titleEl ? norm(titleEl.textContent).trim() : '' };
}
