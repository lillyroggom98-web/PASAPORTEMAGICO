import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Encabezado from '../components/Encabezado';
import { CATEGORIAS, LUGARES, PUEBLO } from '../data/lugares';
import COORDS from '../data/coordenadas.json';

// Solo se dibujan lugares con coordenadas REALES (src/data/coordenadas.json, generado con `npm run geocodificar`).
// Un lugar sin coordenadas no se pinta en una posición inventada: su botón abre la dirección en Google Maps.
const posicion = (l) => COORDS[l.id];
const verificada = (l) => Array.isArray(COORDS[l.id]) && COORDS[l.id].length === 2;
const gmaps = (l) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.titulo} ${l.dir}`)}`;

export default function Mapa() {
  const ref = useRef(null);
  const mapa = useRef(null);
  const marcas = useRef({});
  const [sel, setSel] = useState(null);

  useEffect(() => {
    const m = L.map(ref.current, { scrollWheelZoom: true }).setView(PUEBLO.centro, 15);
    mapa.current = m;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    const pts = [];
    LUGARES.filter(verificada).forEach((l) => {
      const c = CATEGORIAS[l.cat].c, pos = posicion(l);
      pts.push(pos);
      marcas.current[l.id] = L.marker(pos, { icon: L.divIcon({ className: '', html: `<span class="pin" style="background:${c}"></span>`, iconSize: [22, 22], iconAnchor: [11, 22], popupAnchor: [0, -22] }) })
        .addTo(m)
        .bindPopup(`<b>${l.titulo}</b><br><small>${l.dir}</small><br><a href="#/app/lugar/${l.id}">Ver lugar</a> · <a href="${gmaps(l)}" target="_blank" rel="noopener">Cómo llegar</a>`)
        .on('click', () => setSel(l.id));
    });
    if (pts.length > 1) m.fitBounds(pts, { padding: [30, 30], maxZoom: 16 });
    else if (pts.length === 1) m.setView(pts[0], 16);
    setTimeout(() => m.invalidateSize(), 100);
    const ajustar = () => m.invalidateSize();
    addEventListener('resize', ajustar);
    return () => { removeEventListener('resize', ajustar); m.remove(); };
  }, []);

  const ir = (l) => {
    setSel(l.id);
    if (!verificada(l)) return window.open(gmaps(l), '_blank', 'noopener');
    mapa.current.setView(posicion(l), 17);
    marcas.current[l.id].openPopup();
  };

  return (
    <>
      <Encabezado titulo="Mapa" color="#6D8B5E" />
      <div className="mapa-grid">
        <div ref={ref} className="mapa" role="region" aria-label="Mapa de Xicotepec" />
        <aside className="mapa-lista" aria-label="Lugares">
          <h2>Lugares ({LUGARES.length})</h2>
          {Object.entries(CATEGORIAS).map(([k, c]) => (
            <div key={k}>
              <h3 style={{ color: c.c }}>{c.i} {c.n}</h3>
              {LUGARES.filter((l) => l.cat === k).map((l) => (
                <button key={l.id} className={sel === l.id ? 'on' : ''} onClick={() => ir(l)}>
                  <span>{l.titulo}</span>{!verificada(l) && <small title="Sin ubicación en el mapa: abre Google Maps">↗</small>}
                </button>
              ))}
            </div>
          ))}
        </aside>
      </div>
      <p className="nota-mapa">Los lugares marcados con ↗ aún no tienen su ubicación en el mapa: al tocarlos se abre su dirección en Google Maps. Toca «Cómo llegar» en cualquier pin para ver la ruta. Requiere conexión para cargar el mapa.</p>
    </>
  );
}
