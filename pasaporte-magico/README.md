# Pasaporte Mágico (PWA · React + JavaScript)

## Comandos
```bash
npm install
npm run dev       # desarrollo
npm run build     # genera /dist
npm run preview   # prueba la versión de producción (service worker activo)
```

## Tus imágenes
- Logo y pantalla de inicio: reemplaza `src/assets/logo.png` y `src/assets/hero.png`.
- Íconos de la PWA: reemplaza `public/icons/icon-192.png` y `icon-512.png`.
- Fotos de lugares: copia en `src/assets/lugares/` con el id del lugar
  (`yolotli.jpg`, `tawita.png`, `teporingo.webp`, `xicotepec.jpg`, …). Los ids están en `src/data/lugares.js`.
  Si no hay foto, se muestra el recuadro gris.

## Rúbrica
- **App Shell / responsiva:** layouts `LayoutPublico` y `LayoutApp`; CSS adaptable (móvil → escritorio).
- **manifest:** `public/manifest.webmanifest` (nombre, íconos, theme_color, display standalone).
- **Service Worker:** `public/sw.js` — Cache First (estáticos), Network First (navegación y mapa), limpieza de cachés por versión.
- **IndexedDB:** `src/db.js` — usuarios, favoritos y sellos (crear, leer, actualizar y borrar) sin conexión.
- **Despliegue (HTTPS):** Netlify → "Add new site → Deploy manually" y arrastra la carpeta `dist`
  (o conecta el repo: build `npm run build`, publish `dist`). Usa HashRouter, así que no requiere reglas de rutas.
  Auditoría: Chrome DevTools → Lighthouse sobre la URL pública (modo Navegación, móvil).

## Notas
- Login con Google: simulado en modo demostración (requiere la clave real de Google con servidor).
- Mapa: Leaflet + OpenStreetMap; coordenadas aproximadas en `lugares.js`; necesita internet para los mosaicos.
- Para sumar un sello: entra a un lugar y toca "Sellar mi visita".

## Configuración rápida
- **Códigos de sellos:** con servidor se validan en la API contra `negocio.codigo_visita`. En modo demostración usa `src/data/config.js` (`CODIGOS`, uno por lugar; ningún código abre otro lugar).
- **Regalos:** `src/data/regalos.js` (productos de cada tienda que el viajero puede elegir como meta).
- **Menús y datos de lugares:** `src/data/lugares.js`.

## Servidor y base de datos (opcional)
Ver la carpeta `../servidor` (API) y `../base_de_datos` (scripts SQL). Para activarlos copia `.env.example` como `.env` y llena `VITE_API_URL`.
Mapa: `npm run geocodificar` obtiene coordenadas reales y las guarda en `src/data/coordenadas.json`.
Guías completas en `../docs/` (INSTRUCCIONES, LOGIN_SOCIAL, REPORTE).

## Cambios de esta revisión
- Login con Facebook eliminado (frontend, servidor y documentación). Queda correo/contraseña y Google.
- Service Worker corregido (v4): la caché ya se llena y la app abre sin conexión; estrategias Cache First, Stale-While-Revalidate y Network First.
- Mapa: ya no inventa posiciones. Solo dibuja lugares con coordenadas reales de `src/data/coordenadas.json` (`npm run geocodificar`).
- Cola de sincronización offline (IndexedDB `pendientes`) para favoritos y sellos en modo con servidor.
- Publicación: `.github/workflows/deploy.yml` (GitHub Pages) y `docs/PUBLICACION_Y_PRUEBAS.md`.
