// Inicio de sesión real con Google (OAuth). Devuelve el token que el servidor verifica.
const GOOGLE = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export const socialConfigurado = () => Boolean(GOOGLE);

const cargar = (src) =>
  new Promise((ok, err) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src; s.async = true; s.onload = ok;
    s.onerror = () => err(new Error('No se pudo cargar el inicio de sesión. Revisa tu conexión.'));
    document.head.appendChild(s);
  });

export async function tokenGoogle() {
  await cargar('https://accounts.google.com/gsi/client');
  return new Promise((ok, err) => {
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: GOOGLE,
        scope: 'openid email profile',
        callback: (r) => (r.access_token ? ok(r.access_token) : err(new Error('Inicio de sesión cancelado.'))),
        error_callback: () => err(new Error('Inicio de sesión cancelado.')),
      })
      .requestAccessToken();
  });
}
