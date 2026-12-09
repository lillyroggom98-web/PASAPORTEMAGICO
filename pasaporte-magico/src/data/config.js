// MODO DEMOSTRACIÓN (sin servidor). Con servidor (VITE_API_URL) los códigos NO se usan aquí: se validan en la
// API contra negocio.codigo_visita. Estos valores replican base_de_datos/03_datos_iniciales.sql y cada código
// solo abre SU lugar (un código de un lugar nunca desbloquea otro).
export const CODIGOS = {
  luzdeluna: 'PasMaxi01', azotea116: 'PasMaxi02', amalindo: 'PasMaxi03', aristoteles: 'PasMaxi04',
  teporingo: 'PasMaxi05', tostadora: 'PasMaxi06', tawita: 'PasMaxi07', colibri: 'PasMaxi08',
  bellezaserrana: 'PasMaxi09', pabellon: 'PasMaxi10', manitas: 'PasMaxi11', pasillo: 'PasMaxi12',
  cafetour: 'PasMaxi13', turibus: 'PasMaxi14', ecoadventures: 'PasMaxi15', yolotli: 'PasMaxi16',
};
// Misma normalización que el servidor: sin espacios (incluso invisibles) y sin distinguir mayúsculas
export const normaCodigo = (x) => String(x ?? '').normalize('NFKC').replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '').toLowerCase();
export const codigoDe = (id) => CODIGOS[id] || null;
