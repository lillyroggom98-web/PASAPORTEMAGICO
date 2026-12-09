import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { agregar, borrar, hash, obtener, poner, todos } from '../db';
import { api, hayApi, token } from '../api';
import { socialConfigurado, tokenGoogle } from '../social';
import { codigoDe, normaCodigo } from '../data/config';
import { REGALOS, cumpleRegalo, extraLocal } from '../data/regalos';

const DIAS_USUARIO = 30;
const sinRed = (e) => !e?.estado; // api() solo lanza errores sin .estado cuando fetch no pudo conectar
// Nombre de usuario válido: 3 a 30 caracteres y al menos una letra o número (no solo puntos o guiones)
const USUARIO_OK = (n) => /^[\p{L}\p{N}._-]{3,30}$/u.test(n) && /[\p{L}\p{N}]/u.test(n);
const MSG_USUARIO = 'El usuario debe tener de 3 a 30 caracteres (letras, números, punto o guion) y al menos una letra o número.';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// Modo servidor (VITE_API_URL): cuentas y sellos en MySQL. Modo local: IndexedDB (demostración y sin conexión).
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [favs, setFavs] = useState([]);
  const [sellos, setSellos] = useState([]);
  const [recompensa, setRecompensa] = useState(null);
  const [extraApi, setExtraApi] = useState(null);
  const [canjes, setCanjes] = useState([]);
  const [cambioApi, setCambioApi] = useState(null);
  const [pendientes, setPendientes] = useState(0);
  const [avisoSync, setAvisoSync] = useState('');

  const cargarLocal = useCallback(async (u) => {
    setFavs((await todos('favoritos')).filter((x) => x.usuario === u).map((x) => x.lugar));
    setSellos((await todos('sellos')).filter((x) => x.usuario === u));
    setRecompensa((await obtener('recompensas', u))?.regalo || null);
  }, []);

  const aplicarYo = useCallback((d) => {
    setUsuario(d.usuario);
    setFavs(d.favoritos);
    setSellos(d.sellos.map((s) => ({ lugar: s.lugar, fecha: Date.parse(s.fecha) })));
    setRecompensa(d.meta);
    setExtraApi(d.premiosExtra || null);
    setCanjes([...new Set(d.canjes || [])]);
    setCambioApi(d.cambioUsuarioHasta ? Date.parse(d.cambioUsuarioHasta) : null);
  }, []);

  const cargarApi = useCallback(async () => {
    const d = await api('/yo');
    try { localStorage.setItem('yo', JSON.stringify(d)); } catch { /* almacenamiento lleno: solo se pierde el respaldo sin conexión */ }
    aplicarYo(d);
  }, [aplicarYo]);

  const contarPend = useCallback(async () => setPendientes((await todos('pendientes')).length), []);

  // Envía al servidor, en orden, lo que se hizo sin conexión. Sin red se detiene y se reintenta al reconectar;
  // si el servidor lo rechaza (p. ej. código de sello incorrecto) se descarta y se avisa.
  const vaciarCola = useCallback(async (nombre) => {
    if (!hayApi || !token.get() || !nombre) return;
    const cola = (await todos('pendientes')).filter((p) => p.usuario === nombre).sort((a, b) => a.id - b.id);
    let cambio = false;
    for (const p of cola) {
      try {
        if (p.tipo === 'fav') await api(`/favoritos/${p.lugar}`, { metodo: p.metodo });
        else await api('/visitas', { metodo: 'POST', cuerpo: { lugar: p.lugar, codigo: p.codigo } });
        await borrar('pendientes', p.id);
        cambio = true;
      } catch (e) {
        if (sinRed(e) || e.estado === 401 || e.estado >= 500) break; // se conserva para reintentar
        await borrar('pendientes', p.id);
        setAvisoSync(`No se pudo sincronizar «${p.lugar}»: ${e.message}`);
      }
    }
    await contarPend();
    if (cambio) await cargarApi().catch(() => {});
  }, [cargarApi, contarPend]);

  const iniciarLocal = async (u) => {
    localStorage.setItem('sesion', u.usuario);
    setUsuario(u);
    await cargarLocal(u.usuario);
  };
  const iniciarApi = async (r) => {
    token.set(r.token);
    await cargarApi();
  };

  useEffect(() => {
    (async () => {
      try {
        if (hayApi) {
          if (token.get()) await cargarApi();
        } else {
          const n = localStorage.getItem('sesion');
          const u = n && (await obtener('usuarios', n));
          if (u) await iniciarLocal(u);
        }
      } catch (e) {
        if (e.estado === 401) token.quitar();
        else if (hayApi && sinRed(e)) {
          // Sin conexión al abrir la app: se usa la última copia del perfil para no sacar al usuario de su sesión
          try {
            const copia = JSON.parse(localStorage.getItem('yo'));
            aplicarYo(copia);
            // se reflejan también los favoritos marcados sin conexión que aún no llegan al servidor
            const cola = (await todos('pendientes')).filter((p) => p.tipo === 'fav' && p.usuario === copia.usuario.usuario).sort((x, y) => x.id - y.id);
            setFavs((f) => cola.reduce((a, p) => (p.metodo === 'PUT' ? [...new Set([...a, p.lugar])] : a.filter((x) => x !== p.lugar)), f));
          } catch { /* sin copia: pantalla de inicio */ }
        }
      }
      setCargando(false);
    })();
    // eslint-disable-next-line
  }, []);

  // Sincronización automática: al iniciar sesión y cada vez que vuelve la conexión
  useEffect(() => {
    if (!hayApi || !usuario) return;
    contarPend();
    vaciarCola(usuario.usuario);
    const alReconectar = () => vaciarCola(usuario.usuario);
    addEventListener('online', alReconectar);
    return () => removeEventListener('online', alReconectar);
  }, [usuario?.usuario, vaciarCola, contarPend]); // eslint-disable-line

  const registrar = async ({ usuario: n, correo, clave }) => {
    if (!USUARIO_OK(n.trim())) throw new Error(MSG_USUARIO);
    if (hayApi) return iniciarApi(await api('/auth/registro', { metodo: 'POST', cuerpo: { usuario: n, correo, clave } }));
    n = n.trim();
    if (!correo.trim() || clave.length < 8) throw new Error('Completa todos los campos (contraseña de mínimo 8 caracteres).');
    if (await obtener('usuarios', n.toLowerCase())) throw new Error('Ese nombre de usuario ya existe.');
    const u = { usuario: n.toLowerCase(), nombre: n, correo: correo.trim(), clave: await hash(clave), creado: Date.now() };
    await poner('usuarios', u);
    await iniciarLocal(u);
  };

  const entrar = async ({ usuario: n, clave }) => {
    if (hayApi) return iniciarApi(await api('/auth/login', { metodo: 'POST', cuerpo: { usuario: n, clave } }));
    const u = await obtener('usuarios', n.trim().toLowerCase());
    if (!u || u.clave !== (await hash(clave))) throw new Error('Usuario o contraseña incorrectos.');
    await iniciarLocal(u);
  };

  const entrarSocial = async (prov = 'google') => {
    if (hayApi) {
      if (!socialConfigurado()) throw new Error('Falta configurar el acceso con Google (ver README).');
      return iniciarApi(await api('/auth/google', { metodo: 'POST', cuerpo: { token: await tokenGoogle() } }));
    }
    // Modo demostración (sin servidor): cuenta local simulada
    const n = `viajero-${prov}`;
    let u = await obtener('usuarios', n);
    if (!u) {
      u = { usuario: n, nombre: `Viajero ${prov}`, correo: '', clave: '', creado: Date.now() };
      await poner('usuarios', u);
    }
    await iniciarLocal(u);
  };

  const salir = () => {
    localStorage.removeItem('sesion');
    localStorage.removeItem('yo');
    token.quitar();
    setUsuario(null); setFavs([]); setSellos([]); setRecompensa(null); setExtraApi(null); setCambioApi(null); setCanjes([]);
  };

  const alternarFav = async (lugar) => {
    const es = favs.includes(lugar);
    if (hayApi) {
      try {
        await api(`/favoritos/${lugar}`, { metodo: es ? 'DELETE' : 'PUT' });
        return await cargarApi();
      } catch (e) {
        if (!sinRed(e)) throw e;
        // Sin conexión: se guarda en la cola local y se refleja de inmediato en pantalla
        await agregar('pendientes', { tipo: 'fav', lugar, metodo: es ? 'DELETE' : 'PUT', usuario: usuario.usuario, fecha: Date.now() });
        setFavs(es ? favs.filter((x) => x !== lugar) : [...favs, lugar]);
        return contarPend();
      }
    }
    const clave = `${usuario.usuario}:${lugar}`;
    if (es) await borrar('favoritos', clave);
    else await poner('favoritos', { clave, usuario: usuario.usuario, lugar });
    await cargarLocal(usuario.usuario);
  };

  // El código lo valida el servidor (modo API) o config.js (modo local)
  const sellar = async (lugar, codigo) => {
    if (hayApi) {
      try {
        await api('/visitas', { metodo: 'POST', cuerpo: { lugar, codigo } });
        return await cargarApi();
      } catch (e) {
        if (!sinRed(e)) throw e;
        // El código solo lo puede validar el servidor: se guarda y se envía al reconectar (no se muestra el sello hasta validarlo)
        const cola = await todos('pendientes');
        if (!cola.some((p) => p.tipo === 'visita' && p.lugar === lugar && p.usuario === usuario.usuario))
          await agregar('pendientes', { tipo: 'visita', lugar, codigo, usuario: usuario.usuario, fecha: Date.now() });
        await contarPend();
        throw new Error('Sin conexión: guardamos tu código y validaremos el sello automáticamente cuando vuelvas a tener internet.');
      }
    }
    const real = codigoDe(lugar);
    if (!real || normaCodigo(codigo) !== normaCodigo(real)) throw new Error('Código incorrecto para este lugar. Pídelo al encargado del lugar.');
    const clave = `${usuario.usuario}:${lugar}`;
    if (!sellos.some((s) => s.clave === clave)) await poner('sellos', { clave, usuario: usuario.usuario, lugar, fecha: Date.now() });
    await cargarLocal(usuario.usuario);
  };

  // La recompensa se elige una sola vez y solo si ya cumples sus sellos (el servidor también lo valida)
  const elegirRecompensa = async (regalo) => {
    if (recompensa) throw new Error('Tu regalo ya fue elegido y no puede cambiarse.');
    const r = REGALOS.find((x) => x.id === regalo);
    if (!r) throw new Error('Regalo no encontrado.');
    if (hayApi) {
      await api('/meta', { metodo: 'PUT', cuerpo: { regalo } });
      return cargarApi();
    }
    if (!cumpleRegalo(r, sellos)) throw new Error('Aún no completas los sellos requeridos para este regalo.');
    if ((await obtener('recompensas', usuario.usuario))?.regalo) throw new Error('Tu regalo ya fue elegido y no puede cambiarse.');
    await poner('recompensas', { usuario: usuario.usuario, regalo });
    setRecompensa(regalo);
  };

  const canjear = async (regalo) => {
    if (!hayApi) throw new Error('El canje requiere conexión con el servidor.');
    await api('/canjes', { metodo: 'POST', cuerpo: { regalo } });
    await cargarApi();
  };

  // Solo la foto es editable aquí; el correo no se puede cambiar
  const actualizarFoto = async (foto) => {
    if (hayApi) {
      await api('/yo', { metodo: 'PUT', cuerpo: { foto } });
      return cargarApi();
    }
    const u = { ...usuario, foto: foto || null };
    await poner('usuarios', u);
    setUsuario(u);
  };

  // Nombre de usuario: un cambio cada 30 días (el servidor lo valida; en modo local lo valida la app)
  const cambioUsuarioHasta = hayApi ? cambioApi : usuario?.cambioUsuario ? usuario.cambioUsuario + DIAS_USUARIO * 86400000 : null;
  const cambiarUsuario = async (nuevo) => {
    const n = nuevo.trim();
    if (!USUARIO_OK(n)) throw new Error(MSG_USUARIO);
    if (hayApi) {
      await api('/yo/usuario', { metodo: 'PUT', cuerpo: { usuario: n } });
      return cargarApi();
    }
    if (cambioUsuarioHasta && cambioUsuarioHasta > Date.now()) throw new Error(`Solo puedes cambiar tu nombre de usuario una vez al mes. Podrás hacerlo el ${new Date(cambioUsuarioHasta).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.`);
    const clave = n.toLowerCase();
    if (clave === usuario.usuario) throw new Error('Ese ya es tu nombre de usuario.');
    if (await obtener('usuarios', clave)) throw new Error('Ese nombre de usuario ya existe.');
    const viejo = usuario.usuario;
    const u = { ...usuario, usuario: clave, nombre: n, cambioUsuario: Date.now() };
    await poner('usuarios', u);
    for (const f of (await todos('favoritos')).filter((x) => x.usuario === viejo)) { await poner('favoritos', { ...f, clave: `${clave}:${f.lugar}`, usuario: clave }); await borrar('favoritos', f.clave); }
    for (const f of (await todos('sellos')).filter((x) => x.usuario === viejo)) { await poner('sellos', { ...f, clave: `${clave}:${f.lugar}`, usuario: clave }); await borrar('sellos', f.clave); }
    const r = await obtener('recompensas', viejo);
    if (r) { await poner('recompensas', { ...r, usuario: clave }); await borrar('recompensas', viejo); }
    await borrar('usuarios', viejo);
    localStorage.setItem('sesion', clave);
    setUsuario(u);
  };

  const extra = hayApi && extraApi ? extraApi : extraLocal(sellos);

  const v = { usuario, cargando, favs, sellos, recompensa, canjes, registrar, entrar, entrarSocial, salir, alternarFav, sellar, elegirRecompensa, canjear, actualizarFoto, cambiarUsuario, cambioUsuarioHasta, extra, pendientes, avisoSync };
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
