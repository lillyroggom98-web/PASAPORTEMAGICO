# Reporte de revisión — Pasaporte Mágico (2.ª revisión)

> **Importante:** no pude abrir un navegador ni una base MySQL en mi entorno. Verifiqué con: compilación (`npm run build` sin errores), revisión de sintaxis del servidor y 11 pruebas automáticas de la lógica (códigos, regalos, premios extra). **Todo lo visual, la instalación de la PWA, el mapa y MySQL debes probarlos tú** con `docs/INSTRUCCIONES.md`.
> **Rúbrica:** no recibí el documento oficial. Usé los puntos que aparecen en tu conversación (App Shell/responsiva, manifest, Service Worker, IndexedDB, despliegue HTTPS, Lighthouse). Pégame la rúbrica real y la contrasto punto por punto.

## 1. Ya se cumplían (no los toqué salvo lo indicado)
- App Shell con layouts `LayoutPublico`/`LayoutApp`; IndexedDB (`src/db.js`) con usuarios, favoritos, sellos y recompensas; API Express + MySQL; login con correo; Google implementado en código (falta credencial).

## 2. Corregido
| Problema | Causa encontrada | Corrección |
|---|---|---|
| Imágenes desaparecen en el celular | El service worker (a) dejaba fallar la respuesta si `cache.put` fallaba, (b) podía guardar el `index.html` de relleno como si fuera una imagen, (c) devolvía `undefined` sin red; además las imágenes con `loading="lazy"` dentro de carruseles horizontales se pierden al volver a montar la pantalla. | `public/sw.js` v3: guardar en caché ya no puede romper la respuesta, solo cachea 200 no-HTML, ignora peticiones parciales y devuelve error limpio; nuevo `ImgLugar` (sin lazy, reintenta 2 veces); la caché vieja se borra sola. **No pude reproducirlo en un celular**: si persiste, haz Unregister + Clear site data y dime qué navegador usas. |
| Código de sello rechazado | (a) Modo demostración: todos los lugares aceptaban solo `PasMaxi`, pero la BD usa `PasMaxi01…16`. (b) Con servidor: comparación exacta; el teclado del celular pone mayúscula/espacios invisibles. | `config.js` con un código por lugar (sin comodín); el servidor y la app comparan sin espacios/invisibles ni distinción de mayúsculas, **siempre contra el código del lugar indicado** (uno no abre otro). Mensajes: «Código incorrecto para este lugar» y «Sin conexión con el servidor». No se modificó ninguna contraseña de la BD. Si falla aún, ejecuta `SELECT slug, codigo_visita, LENGTH(codigo_visita) FROM negocio;`. |
| Lápiz en pantallas equivocadas | Había un ✎ decorativo en Búsqueda | Quitado; ahora solo existe sobre el avatar del Perfil y edita **solo la foto**. |
| Perfil editable de más | El servidor aceptaba nombre y correo | `PUT /api/yo` solo acepta foto; correo solo se muestra; nombre de usuario solo con `PUT /api/yo/usuario` (1 cambio/30 días, validado en servidor con una sola sentencia atómica y en modo local). |
| Regalo cambiable | `PUT /api/meta` sobrescribía y no verificaba sellos | Se elige una sola vez, solo con los sellos completos, con confirmación; validado en servidor (409/400). Canje: solo el regalo elegido y sin duplicados. |
| Premios del perfil | No distinguía estados ni leía los canjes | `/api/yo` devuelve canjes del usuario (únicos); el perfil separa **Premios obtenidos (canjeados)**, **Mi regalo elegido** (En progreso / Listo / Canjeado) y **Regalos disponibles** (🔒 faltan sellos / Elegir / Bloqueado). |
| Carpeta basura `src/{assets/` | Error al generar | Eliminada. |
| Fotos faltantes | — | `bellezaserrana.jpg` y `xicotepec.jpg` agregadas (optimizadas a ≤ 800 px). La de Belleza Serrana trae marca «© 2025 Google» (captura de Street View): conviene reemplazarla por una foto propia. |

## 3. Implementado desde cero
- Premios adicionales: se desbloquean con ≥1 sello en **cada** categoría; el servidor lo calcula (`/api/premios-extra` y dentro de `/api/yo`); mensaje «¡Premios disponibles!» y pantalla con premios (editables en `PREMIOS_EXTRA`, `src/data/regalos.js`: ejemplos, no hay datos reales de qué regalan los negocios).
- Vista de escritorio propia (≥1024 px): menú lateral, rejillas en lugar de carruseles, detalle/pueblo en 2 columnas, perfil en 2 columnas, mapa + lista de lugares; tabletas con rejilla.
- Mapa: lista de lugares, botón «Cómo llegar» (Google Maps con nombre+dirección) y `npm run geocodificar` (Nominatim) que guarda coordenadas reales en `src/data/coordenadas.json`. **Las coordenadas actuales siguen siendo aproximadas hasta que ejecutes ese comando** (no pude consultar el servicio desde aquí); se marcan con ≈.
- Manifest: `id`, icono *maskable* propio, accesos directos; iconos de instalación.
- `04_perfil_y_premios.sql` (columna `ultimo_cambio_usuario`) — **obligatorio**, si no `/api/yo` falla.

## 4. Todavía no se cumple / pendiente
- **Despliegue HTTPS (Netlify) y reporte Lighthouse:** no existen aún; los haces tú (README). Sin URL pública no hay evidencia.
- Reseñas y calificaciones de la PWA son **texto fijo** («turista 1, 2, 3»); el endpoint `/api/resenas` existe pero ninguna pantalla lo usa.
- Datos repetidos en `lugares.js`/SQL: Barbacoa Tawita con datos de Teporingo; teléfono `764 103 5194` repetido; dirección «2 de Abril 143» en 4 lugares. Debes confirmar los reales.
- Horarios aleatorios/ejemplo; textos genéricos en cafeterías sin ficha.
- Conservado: no hay sincronización IndexedDB→servidor en modo demostración (datos locales); cambio de usuario en modo local no es a prueba de manipulación (solo servidor lo es).
- «Olvidé mi contraseña» no funciona.
- Imágenes `logo.png`/`hero.png`/iconos siguen siendo placeholders.

## 5. Requieren recursos o información
- Credencial de Google (`docs/LOGIN_SOCIAL.md`); SMTP para correos de bienvenida; hosting para servidor + MySQL en la nube; datos reales de los lugares; códigos reales de cada dueño; la rúbrica oficial.

## 6. Evidencias
- `npm run build`: ✓ sin errores (PWA) — 3 s.
- `node --check servidor/src/index.js`: ✓.
- Pruebas automáticas (11/11 ✓): código con mayúscula/espacio/carácter invisible se acepta; código de otro lugar se rechaza; lugar sin código no se desbloquea; los 16 lugares tienen código propio; extras bloqueados con 0 sellos y con 3 de 4 categorías; extras desbloqueados con 1 por categoría; regalo bloqueado sin sellos; con 4 sellos por categoría todos los regalos cumplen.
- **No verificado por mí:** consola del navegador, instalación, service worker en un teléfono, mapa, MySQL real, login social, Lighthouse.
