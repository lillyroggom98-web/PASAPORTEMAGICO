# API de Pasaporte Mágico (Node + Express + MySQL)

## 1. Base de datos (MySQL Workbench)
1. Importa tu `bd_project.sql` (si aún no lo hiciste).
2. Abre y ejecuta, en este orden: `../base_de_datos/02_cambios.sql`, `03_datos_iniciales.sql` y `04_perfil_y_premios.sql`
   (File → Open SQL Script → botón ⚡).
3. Cambia los códigos temporales de cada negocio (`PasMaxi01`…) por los reales:
   `UPDATE negocio SET codigo_visita = 'CodigoDelDueño' WHERE slug = 'amalindo';`

## 2. Servidor
```powershell
cd servidor
copy .env.example .env      # llena JWT_SECRET, DB_PASSWORD, etc.
npm install
npm start                   # http://localhost:3000/api/salud debe responder {"ok":true}
```
JWT_SECRET: cualquier texto largo y aleatorio (32+ caracteres).

## 3. Conectar la PWA
En la carpeta de la PWA copia `.env.example` como `.env` y pon:
```
VITE_API_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=...
```
Luego `npm run dev` (o `npm run build`). Sin `VITE_API_URL` la PWA sigue en modo local.

## 4. Google (inicio de sesión real)
1. https://console.cloud.google.com → crea un proyecto → *APIs y servicios → Pantalla de consentimiento OAuth* (tipo Externo, agrega tu correo).
2. *Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web*.
3. En *Orígenes de JavaScript autorizados* agrega `http://localhost:5173` y la URL pública de tu PWA (https).
4. Copia el ID de cliente en `GOOGLE_CLIENT_ID` (servidor) y `VITE_GOOGLE_CLIENT_ID` (PWA).

## 5. Correos de bienvenida (opcional)
Llena `SMTP_*` en `.env` (por ejemplo, una cuenta SMTP de tu proveedor de correo). Sin eso no se envían correos.

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/registro, /login | Cuenta con correo y contraseña |
| POST | /api/auth/google | Inicio de sesión con Google (recibe `token`) |
| GET / PUT | /api/yo | Perfil, sellos, canjes y premios extra / cambiar solo la foto (el correo no se edita) |
| PUT | /api/yo/usuario | Cambiar nombre de usuario (1 vez cada 30 días, validado en el servidor) |
| PUT | /api/meta | Elegir regalo (una sola vez y solo con los sellos completos) |
| GET | /api/premios-extra | Avance/desbloqueo de premios adicionales (1 sello por categoría) |
| GET | /api/negocios, /api/negocios/:slug | Lugares con reseñas |
| POST | /api/visitas | Sello (valida el código en el servidor) |
| PUT / DELETE | /api/favoritos/:slug | Favoritos |
| POST | /api/resenas | Reseña (solo si ya visitaste) |
| GET / POST | /api/recompensas, /api/canjes | Regalos y canje |

## Publicar
Sube la carpeta `servidor` a un hosting de Node (Render, Railway, etc.) con una MySQL en la nube, define las variables del `.env`
y pon `CORS_ORIGIN` con la URL de tu PWA. Esa URL del servidor (con `/api`) es tu `VITE_API_URL` de producción (debe ser https).
