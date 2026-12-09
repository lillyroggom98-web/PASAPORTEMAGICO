# Publicación (HTTPS), pruebas y evidencias para la rúbrica

## 1. Dónde publicar
**Recomendado: GitHub Pages** (gratis, HTTPS automático, se actualiza con cada `git push`). Funciona sin cambios porque la app usa
`base: './'` y `HashRouter` (las rutas van después de `#`, no hace falta configurar redirecciones).
Alternativas válidas para la rúbrica: Netlify (arrastrar `dist`) o Firebase Hosting.

Pasos (GitHub Pages):
1. Crea un repositorio y sube la carpeta del proyecto (`pasaporte-magico/`, `servidor/`, `base_de_datos/`, `docs/`, `.github/`). No subas `node_modules` ni `.env`.
2. Repositorio → **Settings → Pages → Source: GitHub Actions**.
3. `git push` a `main`: la acción `.github/workflows/deploy.yml` compila y publica. La URL será `https://TU-USUARIO.github.io/TU-REPO/`.
4. Abre esa URL en Chrome → DevTools → Application → *Service Workers* debe decir **activated and running**, y *Manifest* sin advertencias.

Si usas servidor (API + MySQL): GitHub Pages solo aloja la PWA. El servidor debe estar en otro hosting (Render, Railway, etc.) **con HTTPS**; si no,
el navegador bloquea las peticiones (contenido mixto). Pon su URL en la variable `VITE_API_URL` y la URL de la PWA en `CORS_ORIGIN` del servidor.
Sin `VITE_API_URL` la PWA funciona en modo demostración (todo local en IndexedDB), suficiente para la evaluación.

## 2. Justificación técnica del renderizado (rúbrica 1.1): CSR
Se eligió **CSR (Client-Side Rendering)** con React + Vite porque:
- Es una app instalable y de uso autenticado (pasaporte, sellos, favoritos); no depende de que buscadores indexen cada pantalla.
- El **App Shell** (layouts `LayoutPublico` / `LayoutApp`, barra inferior, encabezado) se precarga en el service worker y abre al instante, incluso sin conexión; con SSR cada pantalla requeriría servidor y fallaría offline.
- El contenido (lugares) se empaqueta en el cliente y se muestra desde caché; los datos del usuario viven en IndexedDB.
- Hosting estático gratuito (GitHub Pages/Netlify): no se necesita servidor Node para renderizar.
Contrapartida: el primer render depende de ejecutar JS; se mitiga con el App Shell en caché y un bundle de ~122 kB comprimido.

## 3. Pruebas realizadas (para tu bitácora técnica)
| Prueba | Resultado |
|---|---|
| Lighthouse 12 (móvil, build de producción local) | Rendimiento 96 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 (se agregó `robots.txt`; vuelve a medir en tu URL pública) |
| Service Worker: recargar la app **sin conexión** | Antes: pantalla en blanco (la caché de ejecución nunca se llenaba). Ahora: abre el App Shell completo |
| IndexedDB: marcar favorito sin conexión (modo con servidor) | Se guarda en la cola `pendientes`, se ve de inmediato y se envía solo al reconectar (cola → 0) |
| Sesión al abrir sin conexión (modo con servidor) | Se conserva con la última copia del perfil |
| Imágenes en vista móvil | 17/17 cargan; si una falla se reintenta 3 veces y, si no, se muestra el recuadro gris |

> Lighthouse 12 ya no incluye la categoría «PWA». Para esa evidencia usa Chrome DevTools → **Application**: *Manifest* (sin advertencias, botón «Install» disponible) y *Service Workers*, y captura la prueba «Offline».
> Corre Lighthouse otra vez sobre **tu URL pública** (modo Navegación, Móvil) y guarda el informe (Ctrl+S → HTML) como evidencia de la unidad III.

## 4. Estrategias del Service Worker (rúbrica 2.2)
| Recurso | Estrategia |
|---|---|
| JS, CSS e imágenes con hash (`/assets/…-AbC123xy.ext`) | **Cache First** |
| Íconos, manifest, otros archivos sin hash | **Stale-While-Revalidate** |
| Navegación (`index.html`) | **Network First** con respaldo al App Shell |
| Mosaicos del mapa (OpenStreetMap) | **Network First**, caché limitada a 150 mosaicos |
| API (otro origen) | No se intercepta |
Ciclo de vida: `install` (precarga el App Shell incluyendo los archivos con hash) → `activate` (borra cachés de versiones anteriores) → actualización por cambio de `VERSION` en `public/sw.js`.
