// IndexedDB: usuarios, favoritos, sellos y cola de cambios pendientes de sincronizar (funciona sin conexión)
let _db;
const abrir = () =>
  _db ||
  (_db = new Promise((ok, err) => {
    const r = indexedDB.open('pasaporte-db', 3);
    r.onupgradeneeded = () => {
      ['usuarios:usuario', 'favoritos:clave', 'sellos:clave', 'recompensas:usuario'].forEach((s) => {
        const [n, k] = s.split(':');
        if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: k });
      });
      // Cola de operaciones hechas sin conexión (se envían al servidor al reconectar)
      if (!r.result.objectStoreNames.contains('pendientes')) r.result.createObjectStore('pendientes', { keyPath: 'id', autoIncrement: true });
    };
    r.onblocked = () => err(new Error('Cierra las otras pestañas de la app para actualizar la base de datos local.'));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => err(r.error);
  }));

const tx = async (store, modo, fn) => {
  const d = await abrir();
  return new Promise((ok, err) => {
    const t = d.transaction(store, modo);
    const q = fn(t.objectStore(store));
    t.oncomplete = () => ok(q && q.result);
    t.onerror = () => err(t.error);
    t.onabort = () => err(t.error || new Error('La operación en la base de datos local se canceló.'));
  });
};

export const poner = (s, v) => tx(s, 'readwrite', (o) => o.put(v)); // Create / Update
export const obtener = (s, k) => tx(s, 'readonly', (o) => o.get(k)); // Read
export const todos = (s) => tx(s, 'readonly', (o) => o.getAll()); // Read all
export const borrar = (s, k) => tx(s, 'readwrite', (o) => o.delete(k)); // Delete
export const agregar = (s, v) => tx(s, 'readwrite', (o) => o.add(v)); // Create (clave automática, para la cola)

export async function hash(t) {
  if (!globalThis.crypto?.subtle) return t;
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
