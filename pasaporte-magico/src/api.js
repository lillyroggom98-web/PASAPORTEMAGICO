// Cliente de la API (servidor/). Si VITE_API_URL no existe, la app usa solo IndexedDB.
const BASE = import.meta.env.VITE_API_URL;
export const hayApi = Boolean(BASE);
export const token = { get: () => localStorage.getItem('token'), set: (t) => localStorage.setItem('token', t), quitar: () => localStorage.removeItem('token') };

export async function api(ruta, { metodo = 'GET', cuerpo } = {}) {
  let r;
  try {
    r = await fetch(`${BASE}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1', ...(token.get() ? { Authorization: `Bearer ${token.get()}` } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new Error('Sin conexión con el servidor. Revisa tu internet e inténtalo de nuevo.');
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(d.error || 'Ocurrió un error.');
    e.estado = r.status;
    throw e;
  }
  return d;
}
