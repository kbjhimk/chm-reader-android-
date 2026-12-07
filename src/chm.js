// CHM 归档访问：打开、编码识别、目录构建、内嵌资源取用
import { CHMReader } from 'chmkit/browser';

const CHM_MAGIC = [0x49, 0x54, 0x53, 0x46]; // ITSF

export function isChm(bytes) {
  if (!bytes || bytes.length < 4) return false;
  return CHM_MAGIC.every((b, i) => bytes[i] === b);
}

export async function openReader(bytes) {
  const src = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return CHMReader.open(src, {
    maxFileSize: 96 * 1024 * 1024,
    maxCacheBytes: 32 * 1024 * 1024,
    defaultEncoding: 'utf-8',
  });
}

// ---------- 编码 ----------
const encCache = new Map();

export function decodeFile(reader, path) {
  if (encCache.has(path)) return encCache.get(path);
  let text = '';
  let bytes = null;
  try { bytes = reader.readFile(path); } catch { bytes = null; }
  if (!bytes) return '';
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4000)).toLowerCase();
  let enc = null;
  const m = head.match(/charset\s*=\s*["']?([a-z0-9_-]+)/);
  if (m) enc = m[1];
  if (!enc) {
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { enc = 'gbk'; }
  }
  if (!text) {
    try { text = new TextDecoder(enc === 'gb2312' ? 'gbk' : enc).decode(bytes); }
    catch { text = new TextDecoder('utf-8').decode(bytes); }
  }
  encCache.set(path, text);
  return text;
}

// CHM 内 .hhc/.hhk 里非 UTF-8 文件名常按单字节解码成 latin1，这里还原
export function fixName(s) {
  if (!s) return s;
  let high = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c > 0xff) return s; // 已含正常多字节字符，不动
    if (c >= 0x80) high++;
  }
  if (!high) return s;
  try {
    const bytes = Uint8Array.from(s, (ch) => ch.charCodeAt(0) & 0xff);
    const out = new TextDecoder('gbk').decode(bytes);
    return /[\u4e00-\u9fff]/.test(out) ? out : s;
  } catch {
    return s;
  }
}

// ---------- 路径工具 ----------
export function normalizePath(p) {
  if (!p) return '';
  let s = String(p).trim();
  s = s.replace(/^ms-its:[^:]*::/i, '');
  s = s.replace(/^ms-help:\/\//i, '/');
  const hash = s.indexOf('#');
  if (hash >= 0) s = s.slice(0, hash);
  s = s.replace(/\\/g, '/');
  if (!s.startsWith('/')) {
    s = '/' + s;
  }
  s = s.replace(/\/{2,}/g, '/');
  return s;
}

export function resolvePath(base, href) {
  if (!href) return '';
  if (/^(https?:|mailto:|data:|javascript:)/i.test(href)) return href;
  const clean = href.split('#')[0];
  let p = clean.replace(/\\/g, '/');
  if (p.startsWith('/')) return normalizePath(p);
  const baseDir = base.slice(0, base.lastIndexOf('/') + 1);
  const parts = (baseDir + p).split('/');
  const stack = [];
  for (const part of parts) {
    if (part === '.' || part === '') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return '/' + stack.join('/');
}

export function existsLoose(reader, path) {
  if (!path) return false;
  if (reader.exists && reader.exists(path)) return true;
  const noSlash = path.replace(/^\//, '');
  const tries = ['/' + noSlash, noSlash, '/' + noSlash.toLowerCase()];
  for (const t of tries) {
    try { if (reader.exists(t)) return true; } catch { /* ignore */ }
  }
  return false;
}

// ---------- 资源（图片 / 字体）转 blob ----------
const resCache = new Map();

export function resourceUrl(reader, path) {
  if (!path) return '';
  if (resCache.has(path)) return resCache.get(path);
  let url = '';
  try {
    const bytes = reader.readFile(path);
    let mime = 'application/octet-stream';
    try { mime = reader.getMimeType(path) || mime; } catch { /* ignore */ }
    if (!/^image|^font|^text\/css/.test(mime)) mime = guessMime(path) || mime;
    url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch {
    url = '';
  }
  resCache.set(path, url);
  return url;
}

export function clearResourceCache() {
  for (const url of resCache.values()) { try { URL.revokeObjectURL(url); } catch { /* ignore */ } }
  resCache.clear();
  encCache.clear();
}

function guessMime(path) {
  const ext = (path.split('.').pop() || '').toLowerCase();
  const map = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
    bmp: 'image/bmp', svg: 'image/svg+xml', webp: 'image/webp', ico: 'image/x-icon',
    woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', css: 'text/css',
  };
  return map[ext] || '';
}

// ---------- 目录 ----------
export function flattenToc(entries, out = [], level = 0) {
  for (const e of entries || []) {
    const path = normalizePath(e.local || '');
    out.push({ name: fixName(e.name) || '(未命名)', path, level });
    if (e.children && e.children.length) flattenToc(e.children, out, level + 1);
  }
  return out;
}

export function htmlFiles(reader) {
  try {
    return reader.listFiles('**/*.htm*').filter((p) => /\.html?$/i.test(p));
  } catch {
    return [];
  }
}

export function fallbackToc(reader) {
  const files = htmlFiles(reader);
  return files.map((p) => {
    let name = p.split('/').pop().replace(/\.html?$/i, '');
    try {
      const t = decodeFile(reader, p);
      const m = t.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (m && m[1].trim()) name = m[1].replace(/\s+/g, ' ').trim();
    } catch { /* ignore */ }
    return { name: fixName(name), path: p, level: 0 };
  });
}

export function buildToc(reader) {
  let toc = [];
  let meta = {};
  try { meta = reader.getMetadata() || {}; } catch { meta = {}; }
  let hhc = meta.toc ? resolveInArchive(reader, meta.toc) : '';
  if (!hhc) hhc = safeList(reader).find((p) => /\.hhc$/i.test(String(p))) || '';
  if (hhc) {
    const text = decodeFile(reader, hhc);
    if (text && /<param/i.test(text)) {
      try { toc = parseHhc(text); } catch { toc = []; }
    }
  }
  if (!toc.length) { try { toc = reader.getTOC() || []; } catch { toc = []; } }
  let flat = flattenToc(toc).filter((e) => e.path);
  if (flat.length < 2) {
    const fb = fallbackToc(reader);
    if (fb.length > flat.length) flat = fb;
  }
  return flat;
}

// ---------- 自解析 .hhc（避免库按 UTF-8 解码造成的乱码） ----------
const decodeEnt = (v) => String(v)
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d)))
  .replace(/&amp;/g, '&');

export function resolveInArchive(reader, p) {
  if (!p) return '';
  const list = safeList(reader);
  const lower = new Map(list.map((x) => [String(x).toLowerCase(), x]));
  const n = normalizePath(p);
  return lower.get(n.toLowerCase()) || lower.get(n.toLowerCase().replace(/^\//, '')) || '';
}

function safeList(reader) {
  try { return reader.listFiles() || []; } catch { return []; }
}

export function parseHhc(text) {
  const root = [];
  const levels = [];
  let level = -1;
  let cur = null;
  const re = /<\s*ul\b[^>]*>|<\s*\/\s*ul\s*>|<\s*param\b[^>]*>/gi;
  let m;
  while ((m = re.exec(text))) {
    const tok = m[0];
    if (/^<\s*ul/i.test(tok)) { level += 1; continue; }
    if (/^<\s*\/\s*ul/i.test(tok)) { level = Math.max(-1, level - 1); cur = null; continue; }
    const nm = tok.match(/name\s*=\s*"([^"]*)"/i);
    const vm = tok.match(/value\s*=\s*"([^"]*)"/i);
    if (!nm || !vm) continue;
    const key = nm[1].trim().toLowerCase();
    const val = decodeEnt(vm[1]);
    if (key === 'name') {
      cur = { name: fixName(val.trim()), local: '', children: [] };
      const parent = levels[level - 1];
      if (parent) parent.children.push(cur); else root.push(cur);
      levels[level] = cur;
      levels.length = Math.max(0, level + 1);
    } else if (key === 'local' && cur) {
      cur.local = val.trim();
    }
  }
  const tidy = (arr) => arr
    .filter((e) => e.name || e.local)
    .map((e) => {
      const o = { name: e.name || '(未命名)', local: e.local || '' };
      if (e.children && e.children.length) o.children = tidy(e.children);
      return o;
    });
  return tidy(root);
}
