import { CATEGORIAS, LUGARES } from './lugares.js';

export const MAX = 4;
// Regalos de ejemplo según lo que ofrece cada tienda. Edítalos aquí: { id, cat, nombre, tienda (id del lugar) }
export const REGALOS = [
  { id: 'caf-amalindo', cat: 'cafeterias', nombre: 'Café preparado al momento', tienda: 'amalindo' },
  { id: 'caf-azotea', cat: 'cafeterias', nombre: 'Café de olla', tienda: 'azotea116' },
  { id: 'caf-aristoteles', cat: 'cafeterias', nombre: 'Latte italiano', tienda: 'aristoteles' },
  { id: 'caf-luna', cat: 'cafeterias', nombre: 'Bebida fría de la casa', tienda: 'luzdeluna' },
  { id: 'res-tostadora', cat: 'restaurantes', nombre: 'Concha con nata', tienda: 'tostadora' },
  { id: 'res-colibri', cat: 'restaurantes', nombre: 'Café de olla', tienda: 'colibri' },
  { id: 'res-teporingo', cat: 'restaurantes', nombre: 'Café americano', tienda: 'teporingo' },
  { id: 'res-tawita', cat: 'restaurantes', nombre: 'Vaso de pulque', tienda: 'tawita' },
  { id: 'art-pasillo', cat: 'artesanias', nombre: 'Jarro de barro', tienda: 'pasillo' },
  { id: 'art-manitas', cat: 'artesanias', nombre: 'Pieza de bisutería', tienda: 'manitas' },
  { id: 'art-belleza', cat: 'artesanias', nombre: 'Accesorio artesanal', tienda: 'bellezaserrana' },
  { id: 'art-pabellon', cat: 'artesanias', nombre: 'Dulce típico (jamoncillo)', tienda: 'pabellon' },
  { id: 'tour-turibus', cat: 'tours', nombre: 'Ruta del Turibús', tienda: 'turibus' },
  { id: 'tour-yolotli', cat: 'tours', nombre: 'Recorrido en bicicleta', tienda: 'yolotli' },
  { id: 'tour-cafe', cat: 'tours', nombre: 'Taller de catación', tienda: 'cafetour' },
  { id: 'bolsa', cat: 'bolsa', nombre: 'Bolsa Artesanal', tienda: 'pabellon' },
];
export const GRUPOS = { ...Object.fromEntries(Object.entries(CATEGORIAS).map(([k, c]) => [k, c.n])), bolsa: 'Premio mayor' };
export const requisitos = (r) => (r.cat === 'bolsa' ? Object.keys(CATEGORIAS) : [r.cat]).map((k) => [k, MAX]);

// Sellos del viajero en una categoría (máximo MAX)
export const cuentaCat = (sellos, c) => Math.min(MAX, sellos.filter((s) => LUGARES.find((l) => l.id === s.lugar)?.cat === c).length);
export const progresoRegalo = (r, sellos) => requisitos(r).map(([k, n]) => [k, cuentaCat(sellos, k), n]);
export const cumpleRegalo = (r, sellos) => progresoRegalo(r, sellos).every(([, a, n]) => a >= n);

// Premios adicionales: se desbloquean al visitar al menos un lugar de CADA categoría (no necesitan elegirse).
// Edítalos libremente: { id, nombre, desc, icono }
export const PREMIOS_EXTRA = [
  { id: 'llavero', nombre: 'Llavero artesanal', desc: 'Pequeño llavero hecho a mano por artesanos de Xicotepec.', icono: '🔑' },
  { id: 'cafe', nombre: 'Café de cortesía', desc: 'Una taza de café de la sierra en un lugar participante.', icono: '☕' },
  { id: 'iman', nombre: 'Imán de Xicotepec', desc: 'Imán de recuerdo con el sello del Pueblo Mágico.', icono: '🧲' },
  { id: 'postal', nombre: 'Postal ilustrada', desc: 'Postal con ilustraciones de los lugares que visitaste.', icono: '💌' },
  { id: 'pulsera', nombre: 'Pulsera de viajero', desc: 'Pulsera tejida para presumir tu pasaporte completo.', icono: '📿' },
  { id: 'dulce', nombre: 'Dulce típico', desc: 'Un dulce tradicional de la región.', icono: '🍬' },
];
// Avance hacia los premios adicionales (modo local; con servidor lo calcula la API)
export const extraLocal = (sellos) => {
  const todas = Object.keys(CATEGORIAS);
  const visitadas = todas.filter((c) => cuentaCat(sellos, c) > 0).length;
  return { visitadas, total: todas.length, desbloqueado: visitadas >= todas.length };
};
