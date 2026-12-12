// Acceso mínimo a IndexedDB, el almacenamiento interno del navegador.
// Es la única pieza que habría que cambiar para pasar a un servidor.

const DB_NAME = 'registro-clases';
const DB_VERSION = 2;
export type StoreName = 'students' | 'lessons' | 'guides';

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('students')) {
        db.createObjectStore('students', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('lessons')) {
        const lessons = db.createObjectStore('lessons', { keyPath: 'id' });
        lessons.createIndex('studentId', 'studentId');
      }
      if (!db.objectStoreNames.contains('guides')) {
        const guides = db.createObjectStore('guides', { keyPath: 'id' });
        guides.createIndex('studentId', 'studentId');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function result<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAll<T>(store: StoreName): Promise<T[]> {
  const db = await open();
  return result(db.transaction(store).objectStore(store).getAll()) as Promise<T[]>;
}

export async function getOne<T>(store: StoreName, id: string): Promise<T | undefined> {
  const db = await open();
  return result(db.transaction(store).objectStore(store).get(id)) as Promise<T | undefined>;
}

export async function getByIndex<T>(store: StoreName, index: string, value: string): Promise<T[]> {
  const db = await open();
  const idx = db.transaction(store).objectStore(store).index(index);
  return result(idx.getAll(value)) as Promise<T[]>;
}

/** Guarda varios registros de una vez. Si falla uno, no se guarda ninguno. */
export async function putMany(items: { store: StoreName; value: unknown }[]): Promise<void> {
  const db = await open();
  const stores = [...new Set(items.map((i) => i.store))];
  if (stores.length === 0) return;
  const tx = db.transaction(stores, 'readwrite');
  for (const { store, value } of items) tx.objectStore(store).put(value);
  return done(tx);
}

export async function removeMany(items: { store: StoreName; id: string }[]): Promise<void> {
  const db = await open();
  const stores = [...new Set(items.map((i) => i.store))];
  if (stores.length === 0) return;
  const tx = db.transaction(stores, 'readwrite');
  for (const { store, id } of items) tx.objectStore(store).delete(id);
  return done(tx);
}

/** Pide al navegador que no borre estos datos por su cuenta. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    // Algunos navegadores no lo permiten. No es grave.
  }
  return false;
}

/** Vacía por completo los almacenes indicados. */
export async function clearStores(stores: StoreName[]): Promise<void> {
  const db = await open();
  const tx = db.transaction(stores, 'readwrite');
  for (const s of stores) tx.objectStore(s).clear();
  return done(tx);
}
