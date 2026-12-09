import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { pool, conUsuario } from './db.js';
import { bienvenida, enviarCorreo } from './correo.js';

const { PORT = 3000, JWT_SECRET, CORS_ORIGIN = 'http://localhost:5173', GOOGLE_CLIENT_ID } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('Falta JWT_SECRET en .env (mínimo 32 caracteres).');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '1mb' }));

const limite = (min, max) =>
  rateLimit({ windowMs: min * 60 * 1000, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: 'Demasiados intentos. Espera unos minutos.' } });
const falla = (http, mensaje) => Object.assign(new Error(mensaje), { http });

// Envuelve una ruta async y traduce los errores (incluidos los mensajes de los triggers de MySQL)
const ruta = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((e) => {
    if (e.http) return res.status(e.http).json({ error: e.message });
    if (e.sqlState === '45000') return res.status(400).json({ error: e.sqlMessage });
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ese registro ya existe.' });
    console.error(e);
    res.status(500).json({ error: 'Error del servidor.' });
  });

const emitir = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
const correoValido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) && c.length <= 120;
const fotoValida = (f) => f === null || (typeof f === 'string' && f.length < 700000 && (f.startsWith('data:image/') || f.startsWith('https://')));
const formato = (u) => ({ usuario: u.nombre_usuario, nombre: u.nombre, correo: u.correo?.endsWith('.invalid') ? '' : u.correo, foto: u.foto });

// ---------- middleware de sesión ----------
const sesion = ruta(async (req, res, next) => {
  let id;
  try {
    ({ id } = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), JWT_SECRET));
  } catch {
    throw falla(401, 'Sesión no válida. Inicia sesión de nuevo.');
  }
  const [[u]] = await pool.query("SELECT id_usuario FROM usuario WHERE id_usuario = ? AND estatus = 'ACTIVO'", [id]);
  if (!u) throw falla(401, 'Sesión no válida. Inicia sesión de nuevo.');
  req.usuario = { id };
  next();
});

// Quita espacios (incluidos invisibles), normaliza Unicode e ignora mayúsculas: los teclados del celular suelen
// poner mayúscula inicial o espacios sin que se note. Se compara siempre contra el código del lugar indicado.
const normaCodigo = (x) => String(x ?? '').normalize('NFKC').replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '').toLowerCase();

const negocioPorSlug = async (slug) => {
  const [[n]] = await pool.query("SELECT id_negocio, codigo_visita FROM negocio WHERE slug = ? AND estatus = 'ACTIVO'", [String(slug || '')]);
  if (!n) throw falla(404, 'Lugar no encontrado.');
  return n;
};

// ---------- salud ----------
app.get('/api/salud', ruta(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}));

// ---------- registro y login con correo ----------
app.post('/api/auth/registro', limite(15, 20), ruta(async (req, res) => {
  const nombre = String(req.body.usuario || '').trim();
  const usuario = nombre.toLowerCase();
  const correo = String(req.body.correo || '').trim().toLowerCase();
  const clave = String(req.body.clave || '');
  if (!/^[\p{L}\p{N}._-]{3,30}$/u.test(nombre) || !/[\p{L}\p{N}]/u.test(nombre)) throw falla(400, 'El usuario debe tener de 3 a 30 caracteres (letras, números, punto o guion) y al menos una letra o número.');
  if (!correoValido(correo)) throw falla(400, 'Escribe un correo válido.');
  if (clave.length < 8) throw falla(400, 'La contraseña debe tener mínimo 8 caracteres.');
  const hash = await bcrypt.hash(clave, 12);
  let id;
  try {
    [{ insertId: id }] = await conUsuario(req, (c) =>
      c.query("INSERT INTO usuario (nombre_usuario, nombre, correo, contrasena_hash, tipo_visitante) VALUES (?, ?, ?, ?, 'TURISTA')", [usuario, nombre, correo, hash]));
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw falla(409, 'Ese usuario o correo ya está registrado.');
    throw e;
  }
  enviarCorreo(correo, '¡Bienvenido a Pasaporte Mágico!', bienvenida(nombre));
  res.status(201).json({ token: emitir(id) });
}));

app.post('/api/auth/login', limite(15, 20), ruta(async (req, res) => {
  const quien = String(req.body.usuario || '').trim().toLowerCase();
  const clave = String(req.body.clave || '');
  const [[u]] = await pool.query("SELECT id_usuario, contrasena_hash FROM usuario WHERE (nombre_usuario = ? OR correo = ?) AND estatus = 'ACTIVO' LIMIT 1", [quien, quien]);
  // Siempre se compara un hash para no revelar si el usuario existe
  const ok = await bcrypt.compare(clave, u?.contrasena_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi');
  if (!u || !u.contrasena_hash || !ok) throw falla(401, 'Usuario o contraseña incorrectos.');
  res.json({ token: emitir(u.id_usuario) });
}));

// ---------- Google ----------
async function ingresoSocial(req, res, proveedor, p) {
  // p: { id, nombre, correo, foto, verificado }
  let id;
  const [[ident]] = await pool.query('SELECT id_usuario FROM identidad_social WHERE proveedor = ? AND id_externo = ?', [proveedor, p.id]);
  id = ident?.id_usuario;
  if (!id) {
    const correo = (p.correo || '').toLowerCase();
    if (correo) {
      const [[u]] = await pool.query('SELECT id_usuario FROM usuario WHERE correo = ?', [correo]);
      // Solo se vincula a una cuenta existente si el proveedor confirma que el correo es de esa persona
      if (u && !p.verificado) throw falla(409, 'Ese correo ya tiene cuenta. Inicia sesión con tu contraseña.');
      id = u?.id_usuario;
    }
    if (!id) {
      const base = (p.nombre || 'viajero').normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase().slice(0, 24) || 'viajero';
      const nombreUsuario = `${base}-${crypto.randomBytes(2).toString('hex')}`;
      [{ insertId: id }] = await conUsuario(req, (c) =>
        c.query("INSERT INTO usuario (nombre_usuario, nombre, correo, tipo_visitante, foto) VALUES (?, ?, ?, 'TURISTA', ?)", [
          nombreUsuario, (p.nombre || 'Viajero').slice(0, 100), correo || `${proveedor.toLowerCase()}-${p.id}@sin-correo.invalid`, fotoValida(p.foto || null) ? p.foto || null : null,
        ]));
      if (correo) enviarCorreo(correo, '¡Bienvenido a Pasaporte Mágico!', bienvenida(p.nombre || 'viajero'));
    }
    await pool.query('INSERT INTO identidad_social (id_usuario, proveedor, id_externo, correo) VALUES (?, ?, ?, ?)', [id, proveedor, p.id, correo || null]);
  }
  const [[u]] = await pool.query("SELECT estatus FROM usuario WHERE id_usuario = ?", [id]);
  if (u.estatus !== 'ACTIVO') throw falla(403, 'Tu cuenta está inactiva.');
  res.json({ token: emitir(id) });
}

app.post('/api/auth/google', limite(15, 30), ruta(async (req, res) => {
  if (!GOOGLE_CLIENT_ID) throw falla(501, 'Google no está configurado en el servidor.');
  const token = String(req.body.token || '');
  const info = await (await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`)).json();
  if (info.error || (info.aud !== GOOGLE_CLIENT_ID && info.azp !== GOOGLE_CLIENT_ID)) throw falla(401, 'Token de Google no válido.');
  const p = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })).json();
  if (!p.sub) throw falla(401, 'No se pudo leer tu cuenta de Google.');
  await ingresoSocial(req, res, 'GOOGLE', { id: p.sub, nombre: p.name, correo: p.email, foto: p.picture, verificado: p.email_verified === true || p.email_verified === 'true' });
}));

// ---------- perfil ----------
// Premios adicionales: se desbloquean al visitar al menos un lugar de CADA categoría activa (se calcula aquí, nunca en el navegador)
const premiosExtra = async (uid) => {
  const [[t]] = await pool.query("SELECT COUNT(DISTINCT id_categoria) AS n FROM negocio WHERE estatus = 'ACTIVO'");
  const [[v]] = await pool.query("SELECT COUNT(DISTINCT n.id_categoria) AS n FROM registro_visita r JOIN negocio n ON n.id_negocio = r.id_negocio WHERE r.id_usuario = ? AND n.estatus = 'ACTIVO'", [uid]);
  const total = Number(t.n), visitadas = Number(v.n);
  return { visitadas, total, desbloqueado: total > 0 && visitadas >= total };
};
// ¿El usuario ya reúne los sellos que pide una recompensa?
const cumpleRequisitos = async (uid, idRecompensa) => {
  const [reqs] = await pool.query(
    `SELECT q.sellos_requeridos AS necesita,
            (SELECT COUNT(*) FROM registro_visita v JOIN negocio n ON n.id_negocio = v.id_negocio WHERE v.id_usuario = ? AND n.id_categoria = q.id_categoria) AS tiene
       FROM recompensa_requisito q WHERE q.id_recompensa = ?`, [uid, idRecompensa]);
  return reqs.every((x) => Number(x.tiene) >= Number(x.necesita));
};
const DIAS_CAMBIO_USUARIO = 30;
const proximoCambio = (ultimo) => (ultimo ? new Date(new Date(ultimo).getTime() + DIAS_CAMBIO_USUARIO * 86400000) : null);
const fechaLarga = (d) => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' });

app.get('/api/yo', sesion, ruta(async (req, res) => {
  const id = req.usuario.id;
  const [[u]] = await pool.query('SELECT nombre_usuario, nombre, correo, foto, meta_regalo, saldo_puntos, ultimo_cambio_usuario FROM usuario WHERE id_usuario = ?', [id]);
  const [fav] = await pool.query('SELECT n.slug FROM favorito f JOIN negocio n ON n.id_negocio = f.id_negocio WHERE f.id_usuario = ?', [id]);
  const [sel] = await pool.query('SELECT n.slug AS lugar, v.fecha_visita AS fecha FROM registro_visita v JOIN negocio n ON n.id_negocio = v.id_negocio WHERE v.id_usuario = ?', [id]);
  const [can] = await pool.query('SELECT DISTINCT r.clave FROM canje c JOIN recompensa r ON r.id_recompensa = c.id_recompensa WHERE c.id_usuario = ?', [id]);
  const hasta = proximoCambio(u.ultimo_cambio_usuario);
  res.json({
    usuario: formato(u), favoritos: fav.map((f) => f.slug), sellos: sel, meta: u.meta_regalo, saldo: u.saldo_puntos,
    canjes: can.map((c) => c.clave), premiosExtra: await premiosExtra(id),
    cambioUsuarioHasta: hasta && hasta > new Date() ? hasta.toISOString() : null,
  });
}));
app.get('/api/premios-extra', sesion, ruta(async (req, res) => res.json(await premiosExtra(req.usuario.id))));

// Solo se puede cambiar la foto. El correo y el nombre NO se editan aquí (aunque el cliente los envíe).
app.put('/api/yo', sesion, ruta(async (req, res) => {
  const foto = req.body.foto ?? null;
  if (!fotoValida(foto)) throw falla(400, 'La foto no es válida o pesa demasiado.');
  await conUsuario(req, (c) => c.query('UPDATE usuario SET foto = ? WHERE id_usuario = ?', [foto, req.usuario.id]));
  res.json({ ok: true });
}));

// Nombre de usuario: máximo un cambio cada 30 días, validado aquí con una sola sentencia atómica
app.put('/api/yo/usuario', sesion, limite(10, 10), ruta(async (req, res) => {
  const nombre = String(req.body.usuario || '').trim();
  if (!/^[\p{L}\p{N}._-]{3,30}$/u.test(nombre) || !/[\p{L}\p{N}]/u.test(nombre)) throw falla(400, 'El usuario debe tener de 3 a 30 caracteres (letras, números, punto o guion) y al menos una letra o número.');
  const nuevo = nombre.toLowerCase();
  const [[u]] = await pool.query('SELECT nombre_usuario, ultimo_cambio_usuario FROM usuario WHERE id_usuario = ?', [req.usuario.id]);
  if (u.nombre_usuario === nuevo) throw falla(400, 'Ese ya es tu nombre de usuario.');
  const hasta = proximoCambio(u.ultimo_cambio_usuario);
  const bloqueado = () => falla(429, `Solo puedes cambiar tu nombre de usuario una vez al mes. Podrás hacerlo de nuevo el ${fechaLarga(hasta)}.`);
  if (hasta && hasta > new Date()) throw bloqueado();
  try {
    const [r] = await conUsuario(req, (c) => c.query(
      `UPDATE usuario SET nombre_usuario = ?, nombre = ?, ultimo_cambio_usuario = UTC_TIMESTAMP()
        WHERE id_usuario = ? AND (ultimo_cambio_usuario IS NULL OR ultimo_cambio_usuario <= UTC_TIMESTAMP() - INTERVAL ${DIAS_CAMBIO_USUARIO} DAY)`,
      [nuevo, nombre, req.usuario.id]));
    if (!r.affectedRows) throw bloqueado();
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw falla(409, 'Ese nombre de usuario ya existe.');
    throw e;
  }
  res.json({ ok: true });
}));

// El regalo se elige UNA sola vez y solo si ya se cumplen sus sellos
app.put('/api/meta', sesion, ruta(async (req, res) => {
  const uid = req.usuario.id;
  const [[r]] = await pool.query("SELECT id_recompensa FROM recompensa WHERE clave = ? AND estatus = 'ACTIVA'", [String(req.body.regalo || '')]);
  if (!r) throw falla(404, 'Regalo no encontrado.');
  const [[u]] = await pool.query('SELECT meta_regalo FROM usuario WHERE id_usuario = ?', [uid]);
  if (u.meta_regalo) throw falla(409, 'Tu regalo ya fue elegido y no puede cambiarse.');
  if (!(await cumpleRequisitos(uid, r.id_recompensa))) throw falla(400, 'Aún no completas los sellos requeridos para este regalo.');
  const [x] = await conUsuario(req, (c) => c.query('UPDATE usuario SET meta_regalo = ? WHERE id_usuario = ? AND meta_regalo IS NULL', [String(req.body.regalo), uid]));
  if (!x.affectedRows) throw falla(409, 'Tu regalo ya fue elegido y no puede cambiarse.');
  res.json({ ok: true });
}));

app.get('/api/negocios', ruta(async (_req, res) => {
  const [r] = await pool.query(`SELECT n.slug, n.nombre, c.nombre AS categoria, n.descripcion, n.puntuacion_promedio, n.total_resenas, n.calle_numero, n.telefono, n.latitud, n.longitud,
    n.facebook_url, n.instagram_url, n.web_url FROM negocio n JOIN categoria c ON c.id_categoria = n.id_categoria WHERE n.estatus = 'ACTIVO' ORDER BY c.nombre, n.nombre`);
  res.json(r);
}));
app.get('/api/negocios/:slug', ruta(async (req, res) => {
  const [[n]] = await pool.query(`SELECT n.slug, n.nombre, c.nombre AS categoria, n.descripcion, n.puntuacion_promedio, n.total_resenas, n.calle_numero, n.telefono, n.latitud, n.longitud,
    n.facebook_url, n.instagram_url, n.web_url FROM negocio n JOIN categoria c ON c.id_categoria = n.id_categoria WHERE n.slug = ? AND n.estatus = 'ACTIVO'`, [req.params.slug]);
  if (!n) throw falla(404, 'Lugar no encontrado.');
  const [resenas] = await pool.query(`SELECT u.nombre, r.calificacion, r.comentario, r.fecha_resena FROM resena r JOIN usuario u ON u.id_usuario = r.id_usuario
    JOIN negocio x ON x.id_negocio = r.id_negocio WHERE x.slug = ? AND r.estatus = 'VISIBLE' ORDER BY r.fecha_resena DESC LIMIT 20`, [req.params.slug]);
  res.json({ ...n, resenas });
}));

// ---------- sellos (el código se valida AQUÍ, nunca en el navegador) ----------
app.post('/api/visitas', sesion, limite(10, 15), ruta(async (req, res) => {
  const n = await negocioPorSlug(req.body.lugar);
  const dado = crypto.createHash('sha256').update(normaCodigo(req.body.codigo)).digest();
  const real = crypto.createHash('sha256').update(normaCodigo(n.codigo_visita)).digest();
  if (!normaCodigo(req.body.codigo) || !crypto.timingSafeEqual(dado, real)) throw falla(403, 'Código incorrecto para este lugar. Pídelo al encargado del lugar.');
  try {
    await conUsuario(req, (c) => c.query('INSERT INTO registro_visita (id_usuario, id_negocio) VALUES (?, ?)', [req.usuario.id, n.id_negocio]));
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw falla(409, 'Ya tienes el sello de este lugar.');
    throw e;
  }
  res.status(201).json({ ok: true });
}));

// ---------- favoritos ----------
app.put('/api/favoritos/:slug', sesion, ruta(async (req, res) => {
  const n = await negocioPorSlug(req.params.slug);
  await conUsuario(req, (c) => c.query('INSERT IGNORE INTO favorito (id_usuario, id_negocio) VALUES (?, ?)', [req.usuario.id, n.id_negocio]));
  res.json({ ok: true });
}));
app.delete('/api/favoritos/:slug', sesion, ruta(async (req, res) => {
  const n = await negocioPorSlug(req.params.slug);
  await conUsuario(req, (c) => c.query('DELETE FROM favorito WHERE id_usuario = ? AND id_negocio = ?', [req.usuario.id, n.id_negocio]));
  res.json({ ok: true });
}));

// ---------- reseñas (el trigger exige haber visitado el lugar) ----------
app.post('/api/resenas', sesion, ruta(async (req, res) => {
  const n = await negocioPorSlug(req.body.lugar);
  const cal = Number(req.body.calificacion);
  if (!Number.isInteger(cal) || cal < 1 || cal > 5) throw falla(400, 'La calificación debe ser de 1 a 5.');
  const comentario = String(req.body.comentario || '').trim().slice(0, 300) || null;
  try {
    await conUsuario(req, (c) => c.query('INSERT INTO resena (id_usuario, id_negocio, calificacion, comentario) VALUES (?, ?, ?, ?)', [req.usuario.id, n.id_negocio, cal, comentario]));
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw falla(409, 'Ya calificaste este lugar.');
    throw e;
  }
  res.status(201).json({ ok: true });
}));

// ---------- recompensas y canjes ----------
app.get('/api/recompensas', ruta(async (_req, res) => {
  const [r] = await pool.query("SELECT r.clave, r.nombre, n.nombre AS negocio, r.puntos_requeridos FROM recompensa r JOIN negocio n ON n.id_negocio = r.id_negocio WHERE r.estatus = 'ACTIVA'");
  res.json(r);
}));

app.post('/api/canjes', sesion, ruta(async (req, res) => {
  const uid = req.usuario.id;
  const clave = String(req.body.regalo || '');
  const [[r]] = await pool.query("SELECT id_recompensa FROM recompensa WHERE clave = ? AND estatus = 'ACTIVA'", [clave]);
  if (!r) throw falla(404, 'Regalo no encontrado.');
  const [[u]] = await pool.query('SELECT meta_regalo FROM usuario WHERE id_usuario = ?', [uid]);
  if (u.meta_regalo !== clave) throw falla(400, 'Solo puedes canjear el regalo que elegiste.');
  const [[ya]] = await pool.query('SELECT COUNT(*) AS n FROM canje WHERE id_usuario = ? AND id_recompensa = ?', [uid, r.id_recompensa]);
  if (ya.n > 0) throw falla(409, 'Ya canjeaste este regalo.');
  if (!(await cumpleRequisitos(uid, r.id_recompensa))) throw falla(400, 'Aún no completas los sellos requeridos.');
  // El trigger trg_canje_bi valida el saldo y trg_canje_ai lo descuenta
  await conUsuario(req, (c) => c.query('INSERT INTO canje (id_usuario, id_recompensa) VALUES (?, ?)', [uid, r.id_recompensa]), { transaccion: true });
  res.status(201).json({ ok: true });
}));


app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.listen(PORT, () => console.log(`API Pasaporte Mágico en http://localhost:${PORT}/api`));
