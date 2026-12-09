# Inicio de sesión con Google

**Estado del código:** ya está implementado completo. Falta solo crear las credenciales y ponerlas en dos archivos `.env`.
- PWA: `src/social.js` abre la ventana de Google y obtiene un *token*.
- Servidor: `POST /api/auth/google` (en `servidor/src/index.js`) **verifica el token directamente con Google**, crea o busca al usuario y devuelven la sesión propia de la app (JWT).
- Los secretos (JWT_SECRET) viven **solo en `servidor/.env`**; nunca en el código ni en la PWA. Los IDs `VITE_*` de la PWA son públicos por diseño.
- Sin las variables, los botones muestran un aviso (el servidor responde 501) y el registro con correo sigue funcionando.

## Evitar usuarios duplicados (ya resuelto en `ingresoSocial`)
1. Si ya existe esa cuenta de Google (tabla `identidad_social`) → entra al mismo usuario.
2. Si no, pero hay un usuario con el **mismo correo** → se vincula a ese usuario **solo si el proveedor confirma el correo** (Google `email_verified`); si no, se rechaza con "Ese correo ya tiene cuenta".
3. Si no existe → se crea el usuario.

## Google
1. Plataforma: https://console.cloud.google.com con una cuenta de Google → **Crear proyecto**.
2. *APIs y servicios → Pantalla de consentimiento de OAuth* → tipo **Externo** → nombre de la app, tu correo → agrega tu correo como **usuario de prueba**.
3. *Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web*.
4. **Orígenes de JavaScript autorizados:** `http://localhost:5173`, `http://localhost:4173` y, en producción, `https://tu-sitio.netlify.app`.
   **URI de redirección: no se necesita** (usa ventana emergente, no redirección).
5. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`; el "secreto" no se usa) en:
   - `servidor/.env` → `GOOGLE_CLIENT_ID=...`
   - `pasaporte-magico/.env` → `VITE_GOOGLE_CLIENT_ID=...` (el mismo valor)
6. Reinicia servidor y `npm run dev`. Prueba: botón Google → elegir cuenta → debe entrar; en Workbench: `SELECT * FROM identidad_social;`.
7. Producción: en la pantalla de consentimiento pulsa **Publicar aplicación** (si no, solo entran los usuarios de prueba).

## Desarrollo vs. producción
| | Desarrollo | Producción |
|---|---|---|
| PWA | `http://localhost:5173` | `https://…` (Netlify) |
| `VITE_API_URL` | `http://localhost:3000/api` | `https://tu-servidor/api` |
| `CORS_ORIGIN` | localhost 5173/4173 | URL https de la PWA |
| Google | usuarios de prueba | app publicada |
| Secretos | `servidor/.env` local | variables de entorno del hosting (nunca en Git) |

## Cómo verificar
1. `http://localhost:3000/api/salud` → ok.
2. Entrar con Google → la app abre la bienvenida; en la pestaña Network `POST /api/auth/google` → 200.
3. Salir y volver a entrar con la misma cuenta → mismo usuario (no se duplica): `SELECT COUNT(*) FROM usuario WHERE correo='tu@correo';` → 1.
