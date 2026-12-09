# Cómo ejecutar Pasaporte Mágico (Windows, PowerShell)

Estructura real del proyecto (después de descomprimir, `package.json` debe quedar dentro de cada subcarpeta):

```
proyecto/
├─ base_de_datos/      02_cambios.sql · 03_datos_iniciales.sql · 04_perfil_y_premios.sql   (+ tu bd_project.sql)
├─ servidor/           API Node + Express + MySQL  (puerto 3000)
└─ pasaporte-magico/   PWA React + Vite            (puerto 5173 en desarrollo, 4173 en preview)
```
Requisitos: Node.js 18 o superior (`node -v`) y MySQL con MySQL Workbench.

## 1. Base de datos (MySQL Workbench)
1. Abre Workbench y conéctate a tu instancia local (normalmente `root@localhost:3306`).
2. **File → Open SQL Script** y ejecuta con el rayo ⚡, **en este orden**:
   `bd_project.sql` → `base_de_datos/02_cambios.sql` → `03_datos_iniciales.sql` → **`04_perfil_y_premios.sql`** (nuevo).
   Cada uno se ejecuta una sola vez; si repites uno marcará "duplicate".
3. Comprueba:
   ```sql
   USE pasaporte_magico;
   SELECT slug, codigo_visita, LENGTH(codigo_visita) AS largo FROM negocio;        -- 16 filas con su código
   SHOW COLUMNS FROM usuario LIKE 'ultimo_cambio_usuario';                          -- debe aparecer 1 fila
   SELECT nombre FROM categoria;                                                    -- Cafeterias/Restaurantes/Artesanias/Tours
   ```
   Si `largo` no coincide con las letras que ves, el código tiene espacios ocultos (el servidor ya los ignora, pero conviene limpiarlos).
   Si `03` insertó negocios con categoría NULL, el nombre de la categoría en tu BD no coincide con el del script (acentos).

## 2. Servidor (API)
Desde la carpeta `servidor`:
```powershell
cd servidor
copy .env.example .env
notepad .env          # llena JWT_SECRET (32+ caracteres al azar), DB_PASSWORD (tu contraseña de MySQL) y revisa DB_NAME=pasaporte_magico
npm install
npm start
```
Archivos de configuración a revisar: `servidor/.env` (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, CORS_ORIGIN).
Dependencias: se instalan solas con `npm install` (express, mysql2, cors, helmet, jsonwebtoken, bcryptjs, dotenv, nodemailer, express-rate-limit; ver `servidor/package.json`).
**Comprobar que funciona:** abre `http://localhost:3000/api/salud` → debe mostrar `{"ok":true}` (eso confirma servidor **y** conexión a MySQL).

## 3. PWA (frontend)
Desde la carpeta `pasaporte-magico`:
```powershell
cd pasaporte-magico
copy .env.example .env
notepad .env          # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev           # abre http://localhost:5173
```
Si cambias `.env` hay que detener (`Ctrl+C`) y volver a ejecutar `npm run dev`.
**Sin `VITE_API_URL` la app funciona en "modo demostración"** (datos solo en el navegador, IndexedDB): no usa MySQL.

## 4. Comprobar que PWA ↔ servidor ↔ MySQL están conectados
1. Con servidor y PWA corriendo, regístrate en la app con un correo nuevo.
2. En Workbench: `SELECT id_usuario, nombre_usuario, correo FROM usuario ORDER BY id_usuario DESC LIMIT 1;` → debe aparecer tu usuario.
3. En el navegador (F12 → Network, filtro "Fetch/XHR") las peticiones a `localhost:3000/api/...` deben dar **200/201**.
4. Entra a un lugar → «Sellar mi visita» → escribe su código (el de `SELECT slug, codigo_visita FROM negocio`) → `SELECT * FROM registro_visita ORDER BY 1 DESC LIMIT 1;` muestra el sello.

## 5. Probar la PWA instalada (service worker)
```powershell
cd pasaporte-magico
npm run build
npm run preview       # http://localhost:4173  (el service worker solo funciona en esta versión, no en npm run dev)
```
En Chrome: F12 → Application → Manifest (sin errores) y Service Workers (activado). Aparece el icono de instalar en la barra de direcciones.
Si ya habías abierto una versión anterior: Application → Service Workers → **Unregister**, y Storage → **Clear site data**, y recarga.

## 6. Errores comunes
| Mensaje / síntoma | Causa y solución |
|---|---|
| `Could not read package.json` | Estás en la carpeta equivocada (carpeta repetida al descomprimir). `cd` hasta donde esté `package.json`. |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER`/`DB_PASSWORD` incorrectos en `servidor/.env`. |
| `ER_BAD_DB_ERROR` / Unknown database | Aún no importaste `bd_project.sql` o `DB_NAME` está mal escrito. |
| `ER_BAD_FIELD_ERROR ... ultimo_cambio_usuario` | Falta ejecutar `04_perfil_y_premios.sql`. |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL no está iniciado (Servicios de Windows → MySQL80 → Iniciar). |
| `EADDRINUSE :3000` | Ya hay otro servidor en el puerto 3000; ciérralo o cambia `PORT`. |
| "Sin conexión con el servidor" en la app | El servidor no está corriendo, `VITE_API_URL` mal, o `CORS_ORIGIN` no incluye la URL desde donde abres la PWA. |
| Error CORS en consola | Agrega la URL exacta (con puerto) a `CORS_ORIGIN` y reinicia el servidor. |
| La app funciona pero no guarda en MySQL | Falta `.env` en `pasaporte-magico` (modo demostración). |
| Imágenes/cambios viejos tras actualizar | Service worker anterior: Unregister + Clear site data. |
| «Código incorrecto» | Revisa que el código sea el **de ese lugar** (`SELECT slug, codigo_visita FROM negocio`). |
