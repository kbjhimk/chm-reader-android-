// 本地存储层：IndexedDB 封装（书籍原始字节、编辑、画笔、书签、进度、设置）
const DB_NAME = 'chm-reader';
const DB_VER = 1;
let _db = null;

function open() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('edits')) db.createObjectStore('edits', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('strokes')) db.createObjectStore('strokes', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('bookmarks')) db.createObjectStore('bookmarks', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('progress')) db.createObjectStore('progress', { keyPath: 'bookId' });
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'k' });
    };
    req.onsuccess = () => { _db = req.result; resolve(_db); };
    req.onerror = () => reject(req.error);
  });
}

async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const os = t.objectStore(store);
    let out;
    try { out = fn(os); } catch (e) { reject(e); return; }
    t.oncomplete = () => resolve(out && out.__req ? out.__req.result : out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

const wrap = (r) => ({ __req: r });

export const db = {
  put(store, value) { return tx(store, 'readwrite', (os) => wrap(os.put(value))); },
  get(store, key) { return tx(store, 'readonly', (os) => wrap(os.get(key))); },
  del(store, key) { return tx(store, 'readwrite', (os) => wrap(os.delete(key))); },
  all(store) { return tx(store, 'readonly', (os) => wrap(os.getAll())); },
  clear(store) { return tx(store, 'readwrite', (os) => os.clear()); },
};

export const editsId = (bookId, chapter, index) => `${bookId}|${chapter}|${index}`;
export const strokeId = (bookId, chapter, blockIndex) => `${bookId}|${chapter}|${blockIndex}`;
