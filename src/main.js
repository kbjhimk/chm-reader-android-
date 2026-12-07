import { db, editsId, strokeId } from './db.js';
import {
  isChm, openReader, decodeFile, fixName, normalizePath, resolvePath,
  resourceUrl, clearResourceCache, buildToc,
} from './chm.js';
import { extractBlocks, textOf } from './extract.js';

/* ============================================================
   状态
   ============================================================ */
const S = {
  book: null,
  reader: null,
  fileMap: new Map(),
  toc: [],
  tocMap: new Map(),
  chapter: '',
  chapterName: '',
  blocks: [],
  patches: new Map(),
  page: 0,
  pages: 1,
  pageW: 0,
  padL: 0,
  font: 18,
  lh: 1.75,
  theme: 'light',
  penOn: false,
  penColor: '#e0533d',
  penWidth: 5,
  eraser: false,
  editOn: false,
  drawings: [],
  hl: '',
  notesCache: [],
};

const $ = (id) => document.getElementById(id);
const el = {
  shelf: $('shelf'), reader: $('reader'),
  shelfList: $('shelf-list'),
  flow: $('flow'), viewport: $('viewport'), pen: $('pen'),
  pageno: $('pageno'), pagetotal: $('pagetotal'), bar: $('bar'),
  rdTitle: $('rd-title'), rdChapter: $('rd-chapter'),
  scrim: $('scrim'), tocDrawer: $('toc-drawer'), tocList: $('toc-list'),
  toast: $('toast'), loading: $('loading'), loadingText: $('loading-text'),
  editbar: $('editbar'), fileInput: $('file-input'),
};
const pagebox = document.getElementById('pagebox');
const penCtx = el.pen.getContext('2d');
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'b' + Date.now() + Math.random().toString(16).slice(2));

const kwRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\const safe = (fn, fb) =>');
const safe = (fn, fb) => { try { return fn(); } catch { return fb; } };

/* ============================================================
   通用 UI
   ============================================================ */
let toastTimer = null;
function toast(msg, ms = 2200) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), ms);
}

function loading(on, text) {
  el.loading.classList.toggle('hidden', !on);
  if (text) el.loadingText.textContent = text;
}

function showScreen(name) {
  el.shelf.classList.toggle('hidden', name !== 'shelf');
  el.reader.classList.toggle('hidden', name !== 'reader');
  if (name === 'reader') requestAnimationFrame(() => layout(firstVisibleBlock()));
}

function openSheet(id) {
  el.scrim.classList.add('show');
  $(id).classList.add('show');
}
function closeSheets() {
  el.scrim.classList.remove('show');
  document.querySelectorAll('.sheet.show').forEach((n) => n.classList.remove('show'));
  el.tocDrawer.classList.remove('show');
}

/* ============================================================
   设置（持久化）
   ============================================================ */
async function loadSettings() {
  const s = (await db.get('settings', 'ui')) || {};
  S.font = s.font || 18;
  S.lh = s.lh || 1.75;
  S.theme = s.theme || 'light';
  S.penColor = s.penColor || '#e0533d';
  S.penWidth = s.penWidth || 5;
  applySettings();
}

let saveSettingsTimer = null;
function persistSettings() {
  clearTimeout(saveSettingsTimer);
  saveSettingsTimer = setTimeout(() => {
    db.put('settings', { k: 'ui', font: S.font, lh: S.lh, theme: S.theme, penColor: S.penColor, penWidth: S.penWidth });
  }, 250);
}

function applySettings() {
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.style.setProperty('--fs', S.font + 'px');
  document.documentElement.style.setProperty('--lh', String(S.lh));
  const meta = document.querySelector('meta[name="theme-color"]');
  const colors = { light: '#fdfbf7', sepia: '#f4e8d3', dark: '#14140f' };
  if (meta) meta.setAttribute('content', colors[S.theme] || '#fdfbf7');
  $('fs-val').textContent = S.font + ' px';
  document.querySelectorAll('#seg-lh button').forEach((b) => b.classList.toggle('on', Math.abs(Number(b.dataset.v) - S.lh) < 0.01));
  document.querySelectorAll('#seg-theme button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.theme));
  $('tg-pen').classList.toggle('on', S.penOn);
  $('tg-edit').classList.toggle('on', S.editOn);
  $('pen-width').value = String(S.penWidth);
  $('pen-width-val').textContent = String(S.penWidth);
  document.querySelectorAll('#swatches .swatch').forEach((b) => b.classList.toggle('on', b.dataset.c === S.penColor));
  el.pen.classList.toggle('active', S.penOn);
  if (S.penOn) el.viewport.classList.remove('paged-hint');
}

/* ============================================================
   书架
   ============================================================ */
async function renderShelf() {
  const books = (await db.all('books')).sort((a, b) => b.addedAt - a.addedAt);
  const progs = await db.all('progress');
  const progMap = new Map(progs.map((p) => [p.bookId, p]));
  if (!books.length) {
    el.shelfList.innerHTML = '<div class="empty"><b>书架还是空的</b>点右上角「导入 CHM」选择手机里的 .chm 文件<br>所有解析都在本机完成，不会上传</div>';
    return;
  }
  el.shelfList.innerHTML = books.map((b) => {
    const p = progMap.get(b.id);
    const pct = p && p.pages > 1 ? Math.min(99, Math.round(((p.page + 1) / p.pages) * 100)) : 0;
    const sub = p && p.chapterName ? p.chapterName : (b.toc && b.toc.length ? b.toc.length + ' 个章节' : '—');
    return `<div class="bookcard" data-id="${b.id}">
      <div class="cover" style="background:${coverColor(b.title || b.name)}">${esc((b.title || b.name || '?').slice(0, 2))}</div>
      <div class="bt">${esc(b.title || b.name)}</div>
      <div class="meta"><span>${esc(String(sub).slice(0, 16))}</span><span>${pct ? pct + '%' : fmtSize(b.size)}</span></div>
      <button class="del" data-del="${b.id}" title="删除">✕</button>
    </div>`;
  }).join('');
}

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const COVER_PALETTE = [
  [176, 82, 44], [92, 108, 74], [72, 88, 132], [46, 108, 110],
  [126, 74, 96], [154, 112, 52], [78, 96, 122], [120, 96, 60],
];
function coverColor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const c = COVER_PALETTE[h % COVER_PALETTE.length];
  const light = c.map((v) => Math.min(255, Math.round(v * 1.22))).join(',');
  const dark = c.map((v) => Math.round(v * 0.78)).join(',');
  return `linear-gradient(135deg, rgb(${light}), rgb(${dark}))`;
}

/* ============================================================
   导入
   ============================================================ */
async function importBytes(bytes, name) {
  loading(true, '正在解析 CHM…');
  await new Promise((r) => setTimeout(r, 30));
  try {
    if (!isChm(new Uint8Array(bytes.slice(0, 8)))) throw new Error('这不是有效的 CHM 文件（缺少 ITSF 头）');
    const reader = await openReader(bytes);
    const meta = safe(() => reader.getMetadata(), {}) || {};
    const toc = buildToc(reader);
    const files = safe(() => reader.listFiles(), []) || [];
    const base = (name || '').replace(/\.chm$/i, '');
    const cleanMetaTitle = meta.title && !meta.title.includes('\uFFFD') ? meta.title.trim() : '';
    const book = {
      id: uid(),
      name: name || 'book.chm',
      title: cleanMetaTitle || (toc[0] && toc[0].name) || base || '未命名',
      size: bytes.byteLength,
      addedAt: Date.now(),
      bytes,
      toc,
      defaultTopic: normalizePath(meta.defaultTopic || ''),
      fileCount: files.length,
    };
    safe(() => reader.close());
    await db.put('books', book);
    await renderShelf();
    loading(false);
    await openBook(book);
    toast(`已导入：《${book.title}》`);
  } catch (e) {
    loading(false);
    console.error(e);
    toast('导入失败：' + (e && e.message ? e.message : '未知错误'), 3200);
  }
}

async function handleFile(file) {
  if (!file) return;
  if (file.size > 80 * 1024 * 1024) { toast('文件超过 80MB，手机端可能内存不足', 3000); }
  const bytes = await file.arrayBuffer();
  await importBytes(bytes, file.name);
}

/* ============================================================
   打开书 / 章节
   ============================================================ */
function findExisting(path) {
  if (!path) return '';
  const p = normalizePath(path);
  if (safe(() => S.reader.exists(p), false)) return p;
  const hit = S.fileMap.get(p.toLowerCase()) || S.fileMap.get(p.toLowerCase().replace(/^\//, ''));
  return hit || '';
}

async function openBook(book) {
  loading(true, '正在打开…');
  try {
    if (S.reader) { safe(() => S.reader.close()); S.reader = null; }
    clearResourceCache();
    S.book = book;
    S.reader = await openReader(book.bytes);
    S.fileMap = new Map();
    (safe(() => S.reader.listFiles(), []) || []).forEach((p) => {
      S.fileMap.set(String(p).toLowerCase(), p);
      S.fileMap.set(String(p).toLowerCase().replace(/^\//, ''), p);
    });
    S.toc = (book.toc && book.toc.length) ? book.toc : buildToc(S.reader);
    S.tocMap = new Map(S.toc.filter((e) => e.path).map((e) => [normalizePath(e.path).toLowerCase(), e]));

    el.rdTitle.textContent = book.title || book.name;
    $('book-info').innerHTML = `《${esc(book.title)}》· ${fmtSize(book.size)} · ${S.toc.length} 个章节 · ${book.fileCount || '—'} 个文件<br>所有数据都保存在本机（IndexedDB）`;

    const prog = await db.get('progress', book.id);
    const startPath = findExisting(prog && prog.chapter)
      || findExisting(book.defaultTopic)
      || (S.toc[0] && findExisting(S.toc[0].path))
      || findExisting((safe(() => S.reader.listFiles('**/*.htm*'), []) || [])[0] || '');

    showScreen('reader');
    await loadChapter(startPath, { page: prog && prog.chapter === startPath ? prog.page : 0, block: prog && prog.chapter === startPath ? prog.block : undefined });
    loading(false);
  } catch (e) {
    loading(false);
    console.error(e);
    toast('打开失败：' + (e && e.message ? e.message : '未知错误'), 3000);
    showScreen('shelf');
  }
}

async function loadChapter(path, opts = {}) {
  const target = findExisting(path);
  if (!target) { toast('找不到该章节'); return; }
  S.chapter = target;
  S.hl = opts.highlight || '';
  const entry = S.tocMap.get(target.toLowerCase());
  S.chapterName = entry ? entry.name : (target.split('/').pop() || '');
  el.rdChapter.textContent = S.chapterName;

  const html = decodeFile(S.reader, target);
  const ctx = {
    resolvePath: (href) => resolvePath(target, href),
    resource: (p) => (p && !/^https?:/i.test(p) ? resourceUrl(S.reader, findExisting(p) || p) : ''),
  };
  const { blocks } = extractBlocks(html, ctx);

  // 已保存的修改
  S.patches = new Map();
  const allEdits = await db.all('edits');
  for (const e of allEdits) {
    if (e.bookId === S.book.id && e.chapter === target) S.patches.set(e.index, e);
  }

  // 已保存的画笔
  S.drawings = [];
  const allStrokes = await db.all('strokes');
  for (const st of allStrokes) {
    if (st.bookId === S.book.id && st.chapter === target) {
      for (const s of st.strokes) S.drawings.push({ blockIndex: st.blockIndex, ...s });
    }
  }

  renderBlocks(blocks);
  layout(undefined, opts.block, opts.page);
  el.viewport.scrollTop = 0;
  markTocCurrent();
  if (!opts.keepProgress) saveProgress();
}

function renderBlocks(blocks) {
  el.flow.innerHTML = '';
  S.blocks = [];
  const frag = document.createDocumentFragment();
  blocks.forEach((b, i) => {
    const tagName = b.tag === 'table' ? 'div' : b.tag;
    const node = document.createElement(tagName);
    node.className = 'blk ' + b.tag;
    node.dataset.i = String(i);
    let html = b.html;
    const patch = S.patches.get(i);
    if (patch && patch.orig === textOf(b.html)) {
      html = patch.html;
      node.classList.add('patched');
    }
    if (b.tag === 'table') node.innerHTML = '<table>' + html + '</table>';
    else if (b.tag === 'hr') node.innerHTML = '';
    else node.innerHTML = html;
    if (b.tag === 'li') node.dataset.mark = b.ord ? b.ord + '.' : '·';
    if (S.hl) highlightIn(node, S.hl);
    S.blocks.push({ ...b, el: node });
    frag.appendChild(node);
  });
  el.flow.appendChild(frag);
}

function highlightIn(root, kw) {
  if (!kw) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const targets = [];
  let n;
  while ((n = walker.nextNode())) if (n.nodeValue.toLowerCase().includes(kw.toLowerCase())) targets.push(n);
  for (const t of targets) {
    const parts = t.nodeValue.split(new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'));
    const span = document.createElement('span');
    parts.forEach((p) => {
      if (p.toLowerCase() === kw.toLowerCase()) {
        const m = document.createElement('mark');
        m.className = 'hit';
        m.textContent = p;
        span.appendChild(m);
      } else span.appendChild(document.createTextNode(p));
    });
    t.parentNode.replaceChild(span, t);
  }
}

/* ============================================================
   分页排版
   ============================================================ */
function contentBox() {
  const r = pagebox.getBoundingClientRect();
  return { left: r.left, top: r.top, w: r.width, h: r.height };
}

function layout(anchorIndex, atBlock, atPage) {
  const box = contentBox();
  if (box.w <= 0 || box.h <= 0) return;
  S.padL = box.left;
  el.flow.classList.add('instant');
  el.flow.style.transform = 'translateX(0)';
  S.page = 0;

  el.flow.style.width = box.w + 'px';
  el.flow.style.height = box.h + 'px';
  el.flow.style.columnWidth = box.w + 'px';
  S.pageW = box.w;

  const total = el.flow.scrollWidth;
  S.pages = Math.max(1, Math.round(total / box.w) || 1);

  resizePen(box);

  let page = 0;
  if (typeof atBlock === 'number' && S.blocks[atBlock]) {
    page = pageOfBlock(atBlock);
  } else if (typeof atPage === 'number') {
    page = atPage;
  } else if (typeof anchorIndex === 'number' && S.blocks[anchorIndex]) {
    page = pageOfBlock(anchorIndex);
  }
  setPage(Math.max(0, Math.min(page, S.pages - 1)), true);
  updatePager();
}

function blockX(i) {
  const b = S.blocks[i];
  if (!b) return 0;
  const r = b.el.getBoundingClientRect();
  return r.left - contentBox().left + S.page * S.pageW;
}

function pageOfBlock(i) {
  const x = blockX(i);
  return Math.max(0, Math.floor(x / Math.max(1, S.pageW) + 0.02));
}

function firstVisibleBlock() {
  if (!S.blocks.length) return 0;
  const box = contentBox();
  for (let i = 0; i < S.blocks.length; i++) {
    const r = S.blocks[i].el.getBoundingClientRect();
    if (r.right > box.left + 1 && r.left < box.left + box.w * 0.6) return i;
  }
  return 0;
}

let penFadeTimer = null;
function revealPen() {
  el.pen.style.opacity = '1';
  drawPen();
}

function setPage(p, instant) {
  S.page = Math.max(0, Math.min(p, S.pages - 1));
  const animate = !instant && !S.penOn;
  if (animate) {
    // 翻页动画期间隐藏墨迹层，动画结束后按新分页重绘，避免笔迹错位
    el.pen.style.opacity = '0';
    clearTimeout(penFadeTimer);
    penFadeTimer = setTimeout(revealPen, 360);
    el.flow.classList.remove('instant');
  } else {
    el.flow.classList.add('instant');
    requestAnimationFrame(() => el.flow.classList.remove('instant'));
  }
  el.flow.style.transform = `translateX(${-S.page * S.pageW}px)`;
  updatePager();
  if (!animate) revealPen();
  saveProgressSoon();
}

function updatePager() {
  el.pageno.textContent = String(S.page + 1);
  el.pagetotal.textContent = String(S.pages);
  el.bar.style.width = ((S.page + 1) / S.pages) * 100 + '%';
}

function turn(delta) {
  // 本章最后一页继续往后翻 → 进入目录里的下一章（单页章节同样适用）
  if (delta > 0 && S.page >= S.pages - 1) {
    const next = nextChapterPath(+1);
    if (next) {
      loadChapter(next, { autoplay: true });
      return;
    }
    toast('已经是全书的最后一节了');
    return;
  }
  // 本章第一页往前翻 → 回到上一章的最后一页
  if (delta < 0 && S.page <= 0) {
    const prev = nextChapterPath(-1);
    if (prev) {
      loadChapter(prev, { page: Number.MAX_SAFE_INTEGER });
      return;
    }
    toast('已经是全书的第一节了');
    return;
  }
  setPage(S.page + delta, false);
}

function nextChapterPath(dir) {
  const cur = normalizePath(S.chapter).toLowerCase();
  const entries = S.toc.filter((e) => e.path);
  const idx = entries.findIndex((e) => normalizePath(e.path).toLowerCase() === cur);
  if (idx < 0) return '';
  for (let i = idx + dir; i >= 0 && i < entries.length; i += dir) {
    // 目录里可能有多个条目指向同一页（如父节点与首个子节点），跳过自身避免原地循环
    if (normalizePath(entries[i].path).toLowerCase() === cur) continue;
    const p = findExisting(entries[i].path);
    if (p) return p;
  }
  return '';
}

/* ============================================================
   进度
   ============================================================ */
let progTimer = null;
function saveProgressSoon() {
  clearTimeout(progTimer);
  progTimer = setTimeout(saveProgress, 600);
}
async function saveProgress() {
  if (!S.book || !S.chapter) return;
  try {
    await db.put('progress', {
      bookId: S.book.id, chapter: S.chapter, chapterName: S.chapterName,
      page: S.page, pages: S.pages, block: firstVisibleBlock(), ts: Date.now(),
    });
  } catch { /* ignore */ }
}

/* ============================================================
   画笔层
   ============================================================ */
const dpr = () => Math.min(3, window.devicePixelRatio || 1);

function resizePen(box) {
  el.pen.width = Math.round(box.w * dpr());
  el.pen.height = Math.round(box.h * dpr());
  const vr = el.viewport.getBoundingClientRect();
  el.pen.style.left = (box.left - vr.left) + 'px';
  el.pen.style.top = (box.top - vr.top) + 'px';
  el.pen.style.width = box.w + 'px';
  el.pen.style.height = box.h + 'px';
  penCtx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
  drawPen();
}

function visibleRect(i) {
  const b = S.blocks[i];
  if (!b) return null;
  const box = contentBox();
  const r = b.el.getBoundingClientRect();
  if (r.right < box.left - 1 || r.left > box.left + box.w + 1) return null;
  return r;
}

function drawPen() {
  const box = contentBox();
  penCtx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
  penCtx.clearRect(0, 0, box.w, box.h);
  const vr = el.viewport.getBoundingClientRect();
  for (const s of S.drawings) {
    const r = visibleRect(s.blockIndex);
    if (!r || !r.width || !r.height) continue;
    const ox = r.left - box.left;
    const oy = r.top - box.top;
    penCtx.strokeStyle = s.c;
    penCtx.lineWidth = s.w;
    penCtx.lineCap = 'round';
    penCtx.lineJoin = 'round';
    penCtx.globalAlpha = s.a || 1;
    penCtx.beginPath();
    s.pts.forEach(([nx, ny], idx) => {
      const x = ox + nx * r.width;
      const y = oy + ny * r.height;
      if (idx === 0) penCtx.moveTo(x, y);
      else penCtx.lineTo(x, y);
    });
    penCtx.stroke();
  }
  penCtx.globalAlpha = 1;
}

let drawing = null;

function localPoint(e) {
  const box = contentBox();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
}

function blockAtPoint(x, y) {
  const box = contentBox();
  const stack = document.elementsFromPoint(box.left + x, box.top + y) || [];
  for (const node of stack) {
    if (node.id === 'pen') continue;
    const blk = node.closest ? node.closest('.blk') : null;
    if (!blk || blk.dataset.i == null) continue;
    const r = blk.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    return { i: Number(blk.dataset.i), rect: r };
  }
  return null;
}

el.pen.addEventListener('pointerdown', (e) => {
  if (!S.penOn) return;
  el.pen.setPointerCapture(e.pointerId);
  const p = localPoint(e);
  const hit = blockAtPoint(p.x, p.y);
  if (!hit) return;

  if (S.eraser) {
    const box = contentBox();
    const vr = el.viewport.getBoundingClientRect();
    const idx = S.drawings.findIndex((s) => {
      if (s.blockIndex !== hit.i) return false;
      const r = visibleRect(s.blockIndex);
      if (!r) return false;
      const ox = r.left - box.left;
      const oy = r.top - box.top;
      return s.pts.some(([nx, ny]) => Math.hypot(ox + nx * r.width - p.x, oy + ny * r.height - p.y) < 16);
    });
    if (idx >= 0) {
      const [removed] = S.drawings.splice(idx, 1);
      persistStrokes(removed.blockIndex);
      drawPen();
    }
    return;
  }

  drawing = {
    blockIndex: hit.i,
    rect: hit.rect,
    c: S.penColor,
    w: S.penWidth,
    a: S.penColor === '#f2c94c' ? 0.45 : 1,
    pts: [],
  };
  addPoint(p);
});

function addPoint(p) {
  if (!drawing) return;
  const { rect } = drawing;
  const nx = (p.x + contentBox().left - rect.left) / rect.width;
  const ny = (p.y + contentBox().top - rect.top) / rect.height;
  drawing.pts.push([nx, ny]);
  // 实时绘制
  const vr = el.viewport.getBoundingClientRect();
  const box = contentBox();
  penCtx.strokeStyle = drawing.c;
  penCtx.lineWidth = drawing.w;
  penCtx.lineCap = 'round';
  penCtx.lineJoin = 'round';
  penCtx.globalAlpha = drawing.a;
  const x = rect.left - box.left + nx * rect.width;
  const y = rect.top - box.top + ny * rect.height;
  if (drawing.pts.length === 1) { penCtx.beginPath(); penCtx.arc(x, y, drawing.w / 2, 0, Math.PI * 2); penCtx.fillStyle = drawing.c; penCtx.fill(); }
  else {
    const prev = drawing.pts[drawing.pts.length - 2];
    const px = rect.left - box.left + prev[0] * rect.width;
    const py = rect.top - box.top + prev[1] * rect.height;
    penCtx.beginPath(); penCtx.moveTo(px, py); penCtx.lineTo(x, y); penCtx.stroke();
  }
  penCtx.globalAlpha = 1;
}

el.pen.addEventListener('pointermove', (e) => {
  if (!drawing) return;
  addPoint(localPoint(e));
});
el.pen.addEventListener('pointerup', () => {
  if (!drawing) return;
  if (drawing.pts.length > 1) {
    const { blockIndex, c, w, a, pts } = drawing;
    S.drawings.push({ blockIndex, c, w, a, pts });
    persistStrokes(blockIndex);
  }
  drawing = null;
  drawPen();
});
el.pen.addEventListener('pointercancel', () => { drawing = null; drawPen(); });

async function persistStrokes(blockIndex) {
  if (!S.book) return;
  const strokes = S.drawings
    .filter((s) => s.blockIndex === blockIndex)
    .map((s) => ({ c: s.c, w: s.w, a: s.a, pts: s.pts.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]) }));
  try {
    await db.put('strokes', {
      id: strokeId(S.book.id, S.chapter, blockIndex),
      bookId: S.book.id, chapter: S.chapter, blockIndex, strokes,
    });
  } catch (e) { console.warn(e); }
}

function undoStroke() {
  if (!S.drawings.length) return toast('本页没有可撤销的笔迹');
  const pageBlocks = new Set(S.blocks.map((b, i) => (visibleRect(i) ? i : -1)).filter((i) => i >= 0));
  for (let i = S.drawings.length - 1; i >= 0; i--) {
    if (pageBlocks.has(S.drawings[i].blockIndex)) {
      const [r] = S.drawings.splice(i, 1);
      persistStrokes(r.blockIndex);
      drawPen();
      return;
    }
  }
  toast('本页没有可撤销的笔迹');
}

function clearPageStrokes() {
  const pageBlocks = new Set(S.blocks.map((b, i) => (visibleRect(i) ? i : -1)).filter((i) => i >= 0));
  const keep = [];
  const touched = new Set();
  for (const s of S.drawings) {
    if (pageBlocks.has(s.blockIndex)) touched.add(s.blockIndex);
    else keep.push(s);
  }
  if (!touched.size) return toast('本页没有笔迹');
  S.drawings = keep;
  touched.forEach((i) => persistStrokes(i));
  drawPen();
  toast('已清除本页笔迹');
}

/* ============================================================
   点击 / 长按 / 滑动
   ============================================================ */
function bindReaderGestures() {
  let gesture = null; // { x, y, t, moved }
  let longTimer = null;
  const SWIPE_MIN = 40;

  const cancelLong = () => { clearTimeout(longTimer); longTimer = null; };

  function begin(x, y) {
    if (S.penOn) return;
    gesture = { x, y, t: Date.now(), moved: false };
    const hit = document.elementFromPoint(x, y);
    const blk = hit && hit.closest ? hit.closest('.blk') : null;
    cancelLong();
    if (blk) {
      longTimer = setTimeout(() => {
        if (!gesture || gesture.moved || S.penOn) return;
        openEditor(Number(blk.dataset.i));
      }, 550);
    }
  }

  function move(x, y) {
    if (!gesture) return;
    if (Math.abs(x - gesture.x) > 8 || Math.abs(y - gesture.y) > 8) {
      gesture.moved = true;
      cancelLong();
    }
  }

  function end(x, y) {
    cancelLong();
    if (!gesture) return;
    const g = gesture;
    gesture = null;
    if (S.penOn) return;

    const dx = x - g.x;
    const dy = y - g.y;
    const dt = Date.now() - g.t;

    // 1) 横向滑动翻页：位移够大且明显偏水平
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.1) {
      turn(dx < 0 ? 1 : -1);
      return;
    }
    if (g.moved || dt > 520) return;

    // 2) 轻点：链接 → 改写 → 左右区域翻页
    const hit = document.elementFromPoint(x, y);
    const link = hit && hit.closest ? hit.closest('a[data-href]') : null;
    if (link) {
      const href = link.getAttribute('data-href');
      if (href && href !== '#') { handleLink(href); return; }
    }
    const blk = hit && hit.closest ? hit.closest('.blk') : null;
    if (S.editOn && blk) { openEditor(Number(blk.dataset.i)); return; }
    const rect = el.viewport.getBoundingClientRect();
    const rel = (x - rect.left) / Math.max(1, rect.width);
    if (rel < 0.3) turn(-1);
    else if (rel > 0.7) turn(1);
  }

  // —— 触摸：走 touch 事件，避免 WebView 手势抢占后只给 pointercancel ——
  el.viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { cancelLong(); gesture = null; return; }
    const t = e.touches[0];
    begin(t.clientX, t.clientY);
  }, { passive: true });

  el.viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    move(t.clientX, t.clientY);
  }, { passive: true });

  el.viewport.addEventListener('touchend', (e) => {
    const t = e.changedTouches && e.changedTouches[0];
    if (!t) { cancelLong(); gesture = null; return; }
    end(t.clientX, t.clientY);
  }, { passive: true });

  el.viewport.addEventListener('touchcancel', () => { cancelLong(); gesture = null; });

  // —— 鼠标 / 触控笔：走 pointer 事件 ——
  el.viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    begin(e.clientX, e.clientY);
  });
  el.viewport.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    move(e.clientX, e.clientY);
  });
  el.viewport.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') return;
    end(e.clientX, e.clientY);
  });
  el.viewport.addEventListener('pointercancel', () => { cancelLong(); gesture = null; });
}
function handleLink(href, e) {
  if (/^https?:/i.test(href)) {
    if (e && e.preventDefault) e.preventDefault();
    window.open(href, '_blank', 'noopener');
    return;
  }
  const p = findExisting(href);
  if (p) loadChapter(p, {});
  else toast('链接指向的页面不在本书中');
}

/* ============================================================
   段落编辑
   ============================================================ */
let editingIndex = -1;

function ensureEditorModal() {
  let m = $('edit-modal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'edit-modal';
  m.className = 'sheet';
  m.style.zIndex = '30';
  m.innerHTML = `
    <div class="handle"></div>
    <div class="shead"><span class="grow">修改段落</span><button class="icon-btn" id="em-close">✕</button></div>
    <div class="sbody">
      <textarea id="em-text" style="width:100%;min-height:150px;font-size:15px;line-height:1.7;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--panel-2);color:var(--ink);font-family:inherit;resize:vertical"></textarea>
      <div class="hint" style="margin:8px 0 4px">修改保存在本机，不影响原始 .chm；可在设置里导出改过的全书。</div>
      <div style="display:flex;gap:10px;justify-content:flex-end;padding:6px 0 10px">
        <button class="btn ghost" id="em-cancel">取消</button>
        <button class="btn" id="em-save">保存</button>
      </div>
    </div>`;
  el.reader.appendChild(m);
  m.querySelector('#em-close').onclick = () => closeEditorModal();
  m.querySelector('#em-cancel').onclick = () => closeEditorModal();
  m.querySelector('#em-save').onclick = () => commitEdit();
  return m;
}

function openEditor(i) {
  const b = S.blocks[i];
  if (!b) return;
  editingIndex = i;
  const m = ensureEditorModal();
  const ta = m.querySelector('#em-text');
  ta.value = textOf(b.el.innerHTML).replace(/\s+/g, ' ').trim();
  m.classList.add('show');
  setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 60);
}

function closeEditorModal() {
  const m = $('edit-modal');
  if (m) m.classList.remove('show');
  editingIndex = -1;
}

async function commitEdit() {
  const m = $('edit-modal');
  const i = editingIndex;
  if (!m || i < 0) return;
  const text = m.querySelector('#em-text').value.trim();
  const orig = textOf(S.blocks[i].html);
  if (!text) { toast('内容不能为空'); return; }
  await db.put('edits', {
    id: editsId(S.book.id, S.chapter, i),
    bookId: S.book.id, chapter: S.chapter, index: i,
    orig, html: esc(text).replace(/\n/g, '<br>'), ts: Date.now(),
  });
  S.patches.set(i, { orig, html: esc(text).replace(/\n/g, '<br>') });
  const node = S.blocks[i].el;
  node.innerHTML = esc(text).replace(/\n/g, '<br>');
  node.classList.add('patched');
  if (S.hl) highlightIn(node, S.hl);
  closeEditorModal();
  layout(i);
  toast('已保存修改');
}

/* ============================================================
   书签
   ============================================================ */
async function addBookmark() {
  if (!S.book) return;
  const i = firstVisibleBlock();
  const text = S.blocks[i] ? textOf(S.blocks[i].el.innerHTML).slice(0, 60) : S.chapterName;
  await db.put('bookmarks', {
    id: uid(), bookId: S.book.id, chapter: S.chapter, chapterName: S.chapterName,
    page: S.page, block: i, excerpt: text, ts: Date.now(),
  });
  await renderMarks();
  toast('已加书签');
}

async function renderMarks() {
  if (!S.book) return;
  const all = await db.all('bookmarks');
  const list = all.filter((m) => m.bookId === S.book.id).sort((a, b) => b.ts - a.ts);
  const box = $('marks-list');
  if (!list.length) {
    box.innerHTML = '<div class="empty" style="padding:34px 10px">还没有书签<br>在阅读时点「＋ 当前位置」</div>';
    return;
  }
  box.innerHTML = list.map((m) => `
    <div class="mark-item" data-id="${m.id}">
      <div class="mi-main" data-open="${m.id}">
        <div class="mi-t">${esc(m.chapterName)} · 第 ${m.page + 1} 页</div>
        <div class="mi-s">${esc(m.excerpt || '')}</div>
        <div class="mi-s" style="opacity:.7">${new Date(m.ts).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
      </div>
      <button class="del" data-delmark="${m.id}">✕</button>
    </div>`).join('');
}

/* ============================================================
   搜索
   ============================================================ */
async function doSearch() {
  const kw = $('search-input').value.trim();
  if (!kw || !S.reader) return;
  const box = $('search-results');
  box.innerHTML = '<div class="hint" style="padding:10px 0">搜索中…</div>';
  await new Promise((r) => setTimeout(r, 20));
  let results = [];
  try {
    results = (S.reader.search(kw, { maxResults: 80, maxMatchesPerFile: 3 }) || [])
      .filter((r) => /\.html?$/i.test(r.path))
      .slice(0, 40);
  } catch (e) {
    box.innerHTML = '<div class="hint">搜索出错：' + esc(e.message || '') + '</div>';
    return;
  }
  if (!results.length) { box.innerHTML = '<div class="hint" style="padding:10px 0">没有找到「' + esc(kw) + '」</div>'; return; }
  box.innerHTML = results.map((r) => {
    const entry = S.tocMap.get(normalizePath(r.path).toLowerCase());
    const name = entry ? entry.name : (r.fileName || r.path);
    const m = r.matches[0];
    const plain = (m ? m.context : '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[^\u4e00-\u9fa5A-Za-z0-9\(\[]+/, '').slice(0, 120);
    const ctx = esc(plain).replace(new RegExp(`(${kwRe(kw)})`, 'ig'), '<em>$1</em>');
    return `<div class="hit-item" data-path="${esc(r.path)}" data-kw="${esc(kw)}">
      <div class="ht">${esc(fixName(name))} <span style="color:var(--ink-2);font-weight:400">(${r.matches.length})</span></div>
      <div class="hc">${ctx || '（命中在正文中）'}</div>
    </div>`;
  }).join('');
}

/* ============================================================
   导出
   ============================================================ */
async function exportBook() {
  if (!S.book) return;
  const all = await db.all('edits');
  const mine = all.filter((e) => e.bookId === S.book.id);
  if (!mine.length) { toast('还没有修改内容，先开启「改文档」试试'); return; }
  // 逐章导出（仅导出有修改的章节，附带目录）
  const chapters = [...new Set(mine.map((e) => e.chapter))];
  let htmlOut = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(S.book.title)}（修订版）</title>
<style>body{font-family:serif;line-height:1.8;max-width:760px;margin:40px auto;padding:0 20px;color:#26221d}
h1{font-family:system-ui;font-size:24px}hr{border:0;border-top:1px solid #ddd;margin:28px 0}.blk{margin:0 0 .8em}</style></head><body>`;
  htmlOut += `<h1>${esc(S.book.title)}</h1><p style="color:#888">导出时间：${new Date().toLocaleString('zh-CN')} · 共修改 ${mine.length} 段</p>`;
  for (const ch of chapters) {
    const entry = S.tocMap.get(ch.toLowerCase());
    htmlOut += `<hr><h2 style="font-family:system-ui">${esc(entry ? entry.name : ch)}</h2>`;
    const edits = mine.filter((e) => e.chapter === ch).sort((a, b) => a.index - b.index);
    htmlOut += edits.map((e) => `<div class="blk">${e.html}</div>`).join('');
  }
  htmlOut += '</body></html>';
  download(`${safeName(S.book.title)}-修订版.html`, htmlOut, 'text/html;charset=utf-8');
  toast(`已导出 ${chapters.length} 个章节的修改`);
}

const safeName = (s) => String(s || 'book').replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);
function download(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ============================================================
   目录
   ============================================================ */
function renderToc() {
  $('toc-count').textContent = S.toc.length + ' 项';
  el.tocList.innerHTML = S.toc.map((e, i) => {
    const lvl = Math.min(3, e.level || 0);
    const cur = e.path && normalizePath(e.path).toLowerCase() === S.chapter.toLowerCase();
    return `<button class="toc-item l${lvl}${cur ? ' cur' : ''}" data-i="${i}">${esc(fixName(e.name))}</button>`;
  }).join('');
  markTocCurrent();
}

function markTocCurrent() {
  document.querySelectorAll('#toc-list .toc-item').forEach((n) => {
    const e = S.toc[Number(n.dataset.i)];
    n.classList.toggle('cur', !!e && e.path && normalizePath(e.path).toLowerCase() === S.chapter.toLowerCase());
  });
}

/* ============================================================
   事件绑定
   ============================================================ */
function bindEvents() {
  // 导入
  $('btn-import').onclick = () => el.fileInput.click();
  el.fileInput.onchange = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) await handleFile(f);
  };
  $('btn-demo').onclick = async () => {
    const books = await db.all('books');
    const found = books.find((b) => b.name === 'demo.chm');
    if (found) { await openBook(found); return; }
    loading(true, '正在加载示例…');
    try {
      const resp = await fetch('demo.chm');
      if (!resp.ok) throw new Error('示例文件缺失');
      const buf = await resp.arrayBuffer();
      await importBytes(buf, 'demo.chm');
    } catch (e) {
      loading(false);
      toast('示例加载失败：' + (e.message || ''), 3000);
    }
  };

  // 书架点击
  el.shelfList.addEventListener('click', async (e) => {
    const delBtn = e.target.closest('[data-del]');
    if (delBtn) {
      e.stopPropagation();
      const id = delBtn.dataset.del;
      const books = await db.all('books');
      const b = books.find((x) => x.id === id);
      if (!b) return;
      if (!confirm(`删除《${b.title}》？本机的标注和书签也会一起删除。`)) return;
      await db.del('books', id);
      await db.del('progress', id);
      const marks = await db.all('bookmarks');
      for (const m of marks.filter((x) => x.bookId === id)) await db.del('bookmarks', m.id);
      const strokes = await db.all('strokes');
      for (const s of strokes.filter((x) => x.bookId === id)) await db.del('strokes', s.id);
      const edits = await db.all('edits');
      for (const s of edits.filter((x) => x.bookId === id)) await db.del('edits', s.id);
      await renderShelf();
      toast('已删除');
      return;
    }
    const card = e.target.closest('.bookcard');
    if (card) {
      const books = await db.all('books');
      const b = books.find((x) => x.id === card.dataset.id);
      if (b) await openBook(b);
    }
  });

  // 阅读器导航
  $('btn-back').onclick = () => { saveProgress(); showScreen('shelf'); renderShelf(); };
  $('prev').onclick = () => turn(-1);
  $('next').onclick = () => turn(1);
  $('btn-toc').onclick = () => { renderToc(); openSheet('toc-drawer'); };
  $('toc-close').onclick = closeSheets;
  el.scrim.onclick = closeSheets;
  // 目录点击
  el.tocList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    const entry = S.toc[Number(b.dataset.i)];
    closeSheets();
    if (entry && findExisting(entry.path)) loadChapter(entry.path, {});
  });

  // 设置
  $('btn-settings').onclick = () => openSheet('sheet-settings');
  $('fs-up').onclick = () => changeFont(+1);
  $('fs-down').onclick = () => changeFont(-1);
  document.querySelectorAll('#seg-lh button').forEach((b) => {
    b.onclick = () => { S.lh = Number(b.dataset.v); applySettings(); persistSettings(); layout(firstVisibleBlock()); };
  });
  document.querySelectorAll('#seg-theme button').forEach((b) => {
    b.onclick = () => { S.theme = b.dataset.v; applySettings(); persistSettings(); };
  });
  $('tg-pen').onclick = () => {
    S.penOn = !S.penOn;
    S.editOn = S.penOn ? false : S.editOn;
    applySettings();
    if (S.penOn) toast('画笔已开启：直接在页面上写画（翻页请用底部箭头）');
  };
  $('tg-edit').onclick = () => {
    S.editOn = !S.editOn;
    if (S.editOn) S.penOn = false;
    applySettings();
    if (S.editOn) toast('已开启改写：点击段落即可修改文字');
  };
  $('pen-undo').onclick = undoStroke;
  $('pen-clear').onclick = clearPageStrokes;
  $('pen-width').oninput = (e) => { S.penWidth = Number(e.target.value); $('pen-width-val').textContent = String(S.penWidth); persistSettings(); };
  $('btn-export').onclick = exportBook;
  $('edit-save').onclick = () => commitEdit();
  $('edit-cancel').onclick = () => closeEditorModal();

  // 书签
  $('btn-marks').onclick = async () => { await renderMarks(); openSheet('sheet-marks'); };
  $('mark-add').onclick = addBookmark;
  $('marks-list').addEventListener('click', async (e) => {
    const delBtn = e.target.closest('[data-delmark]');
    if (delBtn) {
      await db.del('bookmarks', delBtn.dataset.delmark);
      await renderMarks();
      return;
    }
    const open = e.target.closest('[data-open]');
    if (!open) return;
    const all = await db.all('bookmarks');
    const m = all.find((x) => x.id === open.dataset.open);
    if (!m) return;
    closeSheets();
    if (findExisting(m.chapter)) await loadChapter(m.chapter, { block: m.block });
  });

  // 搜索
  $('btn-search').onclick = () => openSheet('sheet-search');
  $('search-go').onclick = doSearch;
  $('search-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
  $('search-results').addEventListener('click', async (e) => {
    const item = e.target.closest('[data-path]');
    if (!item) return;
    closeSheets();
    await loadChapter(item.dataset.path, { highlight: item.dataset.kw });
    // 跳到第一个命中处
    const kw = item.dataset.kw.toLowerCase();
    const idx = S.blocks.findIndex((b) => textOf(b.el.innerHTML).toLowerCase().includes(kw));
    if (idx >= 0) setPage(pageOfBlock(idx), false);
  });

  // 关闭按钮
  document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = closeSheets; });

  // 键盘
  window.addEventListener('keydown', (e) => {
    if (el.reader.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
  });

  el.flow.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'transform') revealPen();
  });

  // 窗口变化
  let rzTimer = null;
  const onResize = () => {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(() => {
      if (el.reader.classList.contains('hidden')) return;
      layout(firstVisibleBlock());
    }, 160);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // 拖拽导入
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', async (e) => {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) await handleFile(f);
  });

  // 色彩点
  const colors = ['#e0533d', '#f2c94c', '#2f6fdd', '#1f1f1f'];
  $('swatches').innerHTML = colors.map((c) => `<button class="swatch${c === S.penColor ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('');
  $('swatches').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    S.penColor = b.dataset.c;
    S.eraser = false;
    applySettings();
    persistSettings();
  });
}

function changeFont(delta) {
  const anchor = firstVisibleBlock();
  S.font = Math.max(13, Math.min(32, S.font + delta));
  applySettings();
  persistSettings();
  layout(anchor);
  if (S.penOn) revealPen();
}

/* ============================================================
   启动
   ============================================================ */
async function boot() {
  bindEvents();
  bindReaderGestures();
  await loadSettings();
  await renderShelf();

  // 从书架或示例直接进入
  // SW & PWA
  // 原生壳（WebView 内的虚拟 https 源）不需要 SW，避免缓存盖住新版本资源
  const isNativeShell = location.host === 'chmreader.local';
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !isNativeShell) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
