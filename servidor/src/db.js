import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pasaporte_magico',
  charset: 'utf8mb4',
  timezone: 'Z',
  waitForConnections: true,
  connectionLimit: 10,
});

// Los triggers de la bitácora leen @app_usuario_id, @app_admin_id y @app_ip: se asignan en CADA petición,
// porque una conexión del pool puede traer los valores de la petición anterior.
export async function conUsuario(req, fn, { transaccion = false } = {}) {
  const c = await pool.getConnection();
  try {
    await c.query('SET @app_usuario_id = ?, @app_admin_id = NULL, @app_ip = ?', [req.usuario?.id ?? null, String(req.ip || '').slice(0, 45)]);
    if (transaccion) await c.beginTransaction();
    const r = await fn(c);
    if (transaccion) await c.commit();
    return r;
  } catch (e) {
    if (transaccion) await c.rollback().catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
