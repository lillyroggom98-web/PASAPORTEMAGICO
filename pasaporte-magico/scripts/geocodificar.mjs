// Obtiene coordenadas REALES de cada lugar y las guarda en src/data/coordenadas.json (el mapa las usa automáticamente).
// Uso (desde la carpeta pasaporte-magico, con internet):
//     npm run geocodificar              → solo busca los lugares que aún no tienen coordenadas
//     npm run geocodificar -- --forzar  → vuelve a buscar todos (NO pisa los que tengas puestos a mano salvo con --forzar)
//
// Orden de búsqueda por lugar (de más a menos preciso):
//   1) Overpass (OpenStreetMap): negocio con ese NOMBRE dentro de Xicotepec            → fuente "nombre"
//   2) Nominatim: "<nombre>, Xicotepec de Juárez, Puebla"                                → fuente "nombre"
//   3) Nominatim: la calle de la dirección (aprox. a nivel de calle)                     → fuente "calle"  (revísala)
// Los resultados fuera de la zona de Xicotepec se descartan. Cualquier lugar "SIN RESULTADO" o de fuente "calle" conviene
// corregirlo a mano: en Google Maps clic derecho sobre el negocio → clic en las coordenadas (se copian) → pegar en coordenadas.json.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { LUGARES } from '../src/data/lugares.js';

const SALIDA = new URL('../src/data/coordenadas.json', import.meta.url);
const forzar = process.argv.includes('--forzar');
const previo = existsSync(SALIDA) ? JSON.parse(readFileSync(SALIDA, 'utf8')) : {};
const CAJA = { sur: 20.22, norte: 20.34, oeste: -98.02, este: -97.9 }; // zona de Xicotepec
const dentro = (p) => p[0] > CAJA.sur && p[0] < CAJA.norte && p[1] > CAJA.oeste && p[1] < CAJA.este;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { 'User-Agent': 'PasaporteMagico/1.0 (proyecto escolar UTXJ)', 'Accept-Language': 'es' };

async function nominatim(q) {
  const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=mx&viewbox=${CAJA.oeste},${CAJA.norte},${CAJA.este},${CAJA.sur}&bounded=1&q=${encodeURIComponent(q)}`;
  const r = await fetch(u, { headers: UA });
  if (!r.ok) throw new Error(`Nominatim HTTP ${r.status}`);
  for (const x of await r.json()) {
    const p = [Number(x.lat), Number(x.lon)];
    if (dentro(p)) return p;
  }
  return null;
}

async function overpass(nombre) {
  const limpio = nombre.replace(/["\\]/g, '').replace(/[().*+?^${}|[\]]/g, ' ').trim();
  const q = `[out:json][timeout:25];nwr["name"~"${limpio}",i](${CAJA.sur},${CAJA.oeste},${CAJA.norte},${CAJA.este});out center 5;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: `data=${encodeURIComponent(q)}`, headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' } });
  if (!r.ok) throw new Error(`Overpass HTTP ${r.status}`);
  for (const e of (await r.json()).elements || []) {
    const p = e.type === 'node' ? [e.lat, e.lon] : e.center ? [e.center.lat, e.center.lon] : null;
    if (p && dentro(p)) return p;
  }
  return null;
}

const intentar = async (fn, arg) => {
  try { return await fn(arg); } catch (e) { console.log('   (error:', e.message + ')'); return null; } finally { await espera(1200); } // Nominatim: máx. 1 petición/seg
};

const res = { ...previo };
const resumen = [];
for (const l of LUGARES) {
  if (res[l.id] && !forzar) { resumen.push([l.id, 'ya tenía', res[l.id]]); continue; }
  const nombre = (l.nombre || l.titulo).replace(/^Tour de café$/i, 'Tour del Café');
  const calle = l.dir.split(',')[0].replace(/\s*(#|No\.?|Int\.?).*$/i, '').trim();
  let p = null, fuente = '';
  if ((p = await intentar(overpass, nombre))) fuente = 'nombre';
  else if ((p = await intentar(nominatim, `${nombre}, Xicotepec de Juárez, Puebla`))) fuente = 'nombre';
  else if ((p = await intentar(nominatim, `${calle}, Xicotepec de Juárez, Puebla`))) fuente = 'calle';
  if (p) { res[l.id] = p.map((n) => Number(n.toFixed(6))); resumen.push([l.id, fuente, res[l.id]]); }
  else resumen.push([l.id, 'SIN RESULTADO', null]);
}
writeFileSync(SALIDA, JSON.stringify(res, null, 2) + '\n');
console.log('\nRESULTADO');
for (const [id, f, p] of resumen) console.log(id.padEnd(15), f.padEnd(14), p ? p.join(', ') : '→ escríbelo a mano en src/data/coordenadas.json');
console.log('\nGuardado en src/data/coordenadas.json. Abre el mapa y compara cada pin; corrige a mano los de fuente "calle" o "SIN RESULTADO".');
