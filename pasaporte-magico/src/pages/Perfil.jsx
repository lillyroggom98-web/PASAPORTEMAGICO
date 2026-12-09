import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Encabezado from '../components/Encabezado';
import ModalServicio from '../components/ModalServicio';
import Boton from '../components/Boton';
import { useAuth } from '../context/AuthContext';
import { hayApi } from '../api';
import { CATEGORIAS, LUGARES, PUEBLO, buscar } from '../data/lugares';
import ImgLugar from '../components/ImgLugar';
import { GRUPOS, MAX, PREMIOS_EXTRA, REGALOS, cuentaCat, cumpleRegalo, progresoRegalo } from '../data/regalos';

// Recorta la foto al centro y la reduce a 256 px para guardarla en IndexedDB
const leerFoto = (f) =>
  new Promise((ok, err) => {
    const r = new FileReader();
    r.onerror = err;
    r.onload = () => {
      const im = new Image();
      im.onerror = err;
      im.onload = () => {
        const m = Math.min(im.width, im.height), c = document.createElement('canvas');
        c.width = c.height = 256;
        c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 256, 256);
        ok(c.toDataURL('image/jpeg', 0.85));
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  });

const fechaCorta = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

// El lápiz del avatar solo cambia la FOTO
function EditarFoto({ onClose }) {
  const { usuario, actualizarFoto } = useAuth();
  const [foto, setFoto] = useState(usuario.foto || null);
  const [error, setError] = useState('');
  const elegir = async (e) => {
    const a = e.target.files[0];
    if (!a) return;
    try { setFoto(await leerFoto(a)); setError(''); } catch { setError('No se pudo leer la imagen.'); }
  };
  const guardar = async (e) => {
    e.preventDefault();
    try { await actualizarFoto(foto); onClose(); } catch (x) { setError(x.message); }
  };
  return (
    <ModalServicio simple titulo="Foto de perfil" onClose={onClose}>
      <form className="form edit" onSubmit={guardar}>
        <div className="avatar grande-av">{foto ? <img src={foto} alt="Tu foto" /> : <span aria-hidden="true">🤠</span>}</div>
        <div className="fila-b">
          <label className="btn btn-azul chico-b">Elegir foto<input type="file" accept="image/*" onChange={elegir} hidden /></label>
          {foto && <button type="button" className="quitar" onClick={() => setFoto(null)}>Quitar</button>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <Boton tipo="submit" variante="naranja">Guardar foto</Boton>
      </form>
    </ModalServicio>
  );
}

// Nombre de usuario: un cambio al mes (el servidor lo vuelve a validar)
function CambiarUsuario({ onClose }) {
  const { usuario, cambiarUsuario, cambioUsuarioHasta } = useAuth();
  const [n, setN] = useState(usuario.nombre);
  const [error, setError] = useState('');
  const bloqueado = cambioUsuarioHasta && cambioUsuarioHasta > Date.now();
  const guardar = async (e) => {
    e.preventDefault();
    try { await cambiarUsuario(n); onClose(); } catch (x) { setError(x.message); }
  };
  return (
    <ModalServicio simple titulo="Nombre de usuario" onClose={onClose}>
      <form className="form edit" onSubmit={guardar}>
        <p className="aviso-mes" role="note">⚠️ Solo puedes cambiar tu nombre de usuario <b>una vez al mes</b>.</p>
        {bloqueado ? <p className="error" role="status">Ya lo cambiaste este mes. Podrás hacerlo de nuevo el {fechaCorta(cambioUsuarioHasta)}.</p> : (
          <div className="campo"><label htmlFor="nu">Nuevo nombre de usuario</label><input id="nu" value={n} onChange={(e) => setN(e.target.value)} minLength={3} maxLength={30} autoCapitalize="none" autoComplete="off" required /></div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {!bloqueado && <Boton tipo="submit" variante="naranja">Guardar</Boton>}
      </form>
    </ModalServicio>
  );
}

export default function Perfil() {
  const { usuario, sellos, salir, recompensa, canjes, elegirRecompensa, canjear, extra, cambioUsuarioHasta } = useAuth();
  const [aviso, setAviso] = useState('');
  const [avisoLista, setAvisoLista] = useState('');
  const nav = useNavigate();
  const [tab, setTab] = useState('pasaporte');
  const [modal, setModal] = useState(null); // foto | usuario | elegir | recompensa | extras
  const [confirmar, setConfirmar] = useState(null); // regalo que se está por elegir
  const [error, setError] = useState('');
  const cuenta = (c) => cuentaCat(sellos, c);
  const elegido = REGALOS.find((r) => r.id === recompensa);
  const progreso = (r) => progresoRegalo(r, sellos);
  const completo = (r) => cumpleRegalo(r, sellos);
  const yaCanjeado = (r) => canjes.includes(r.id);
  const bloqueadoUsuario = cambioUsuarioHasta && cambioUsuarioHasta > Date.now();

  const confirmarEleccion = async () => {
    try { await elegirRecompensa(confirmar.id); setConfirmar(null); setError(''); setModal(null); } catch (x) { setError(x.message); setConfirmar(null); }
  };

  // El regalo elegido queda fijo: el resto de la lista solo se consulta
  const irA = (ruta) => { setModal(null); nav(ruta); };
  const ListaRegalos = () => (
    <>
      {avisoLista && <p className="ayuda" role="status">{avisoLista}</p>}
      {Object.entries(GRUPOS).map(([g, nombre]) => (
        <div key={g} className="grupo">
          <h3>{nombre}</h3>
          {REGALOS.filter((r) => r.cat === g).map((r) => {
            const es = r.id === recompensa, listo = completo(r);
            return (
              <div key={r.id} className={`premio ${es ? 'sel' : ''}`}>
                <span>
                  <strong>{r.nombre}</strong>
                  <small>en <Link to={`/app/lugar/${r.tienda}`} onClick={() => setModal(null)}>{buscar(r.tienda).titulo}</Link></small>
                  <small>{progreso(r).map(([k, a, n]) => `${a}/${n} ${CATEGORIAS[k].n.toLowerCase()}`).join(' · ')}</small>
                </span>
                {es ? <button className="ver" onClick={() => setModal('recompensa')}>✓ Elegido</button>
                  : recompensa ? <button className="bloq" onClick={() => setAvisoLista('Ya elegiste tu regalo y no puede cambiarse.')}>Bloqueado</button>
                  : listo ? <button className="sel-b" onClick={() => setConfirmar(r)}>Elegir</button>
                  : <button className="bloq" onClick={() => irA(r.cat === 'bolsa' ? '/app' : `/app?cat=${r.cat}`)}>🔒 Faltan sellos</button>}
              </div>
            );
          })}
        </div>
      ))}
    </>
  );

  const ganados = REGALOS.filter((r) => yaCanjeado(r));
  const primero = sellos.length ? new Date(Math.min(...sellos.map((s) => s.fecha))) : null;
  const estadoElegido = !elegido ? '' : yaCanjeado(elegido) ? 'Canjeado ✓' : completo(elegido) ? '¡Listo para canjear!' : 'En progreso: aún faltan sellos';

  return (
    <>
      <Encabezado titulo="Perfil" color="#FBB03B" derecha={<button className="salir" onClick={salir}>Salir</button>} />
      <div className="perfil-grid">
        <div className="usuario">
          <div className="avatar-wrap">
            <div className="avatar">{usuario.foto ? <img src={usuario.foto} alt="Tu foto de perfil" /> : <span aria-hidden="true">🤠</span>}</div>
            <button className="lapiz" aria-label="Editar foto de perfil" onClick={() => setModal('foto')}>✎</button>
          </div>
          <div>
            <strong>{usuario.nombre}</strong>
            <p className="correo">{usuario.correo || 'Sin correo registrado'}</p>
            <p className="tot"><span>Viajero</span> | <span>{sellos.length} Sellos totales</span></p>
            <button className="enlace-s" onClick={() => setModal('usuario')}>Cambiar nombre de usuario</button>
            {bloqueadoUsuario && <small className="aviso-mes">Podrás cambiarlo de nuevo el {fechaCorta(cambioUsuarioHasta)}</small>}
          </div>
        </div>
        <div>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'pasaporte'} className={tab === 'pasaporte' ? 'on' : ''} onClick={() => setTab('pasaporte')}>Mi pasaporte</button>
            <button role="tab" aria-selected={tab === 'premios'} className={tab === 'premios' ? 'on' : ''} onClick={() => setTab('premios')}>Premios</button>
          </div>

          {tab === 'premios' ? (
            <>
              <h2 className="sec">🏆 Premios obtenidos</h2>
              {ganados.length ? ganados.map((r) => (
                <div key={r.id} className="premio sel"><span><strong>{r.nombre}</strong><small>en {buscar(r.tienda).titulo}</small></span><button className="ver" disabled>Canjeado ✓</button></div>
              )) : <p className="vacio">Aún no has canjeado ningún premio.</p>}
              <h2 className="sec">🎁 Mi regalo elegido</h2>
              {elegido ? (
                <div className="premio sel"><span><strong>{elegido.nombre}</strong><small>en {buscar(elegido.tienda).titulo}</small><small>{estadoElegido}</small></span><button className="ver" onClick={() => setModal('recompensa')}>Ver más</button></div>
              ) : <p className="ayuda">Todavía no eliges tu regalo. Cuando completes 4 sellos en una categoría podrás elegirlo (solo una vez).</p>}
              <h2 className="sec">📋 Regalos disponibles</h2>
              <p className="ayuda">Aquí solo consultas. Un regalo se desbloquea al completar sus sellos y, una vez elegido, no puede cambiarse.</p>
              <ListaRegalos />
            </>
          ) : (
            <>
              <h2 className="sec">📍 Tus viajes realizados</h2>
              {primero ? (
                <div className="fila"><div className="tarjeta"><ImgLugar id="xicotepec" /><strong>{PUEBLO.nombre}</strong><small>Visitado en {primero.toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })}</small><small>★{PUEBLO.rating}</small></div></div>
              ) : <p className="vacio">Aún no tienes viajes. ¡Sella tu primera visita!</p>}

              <section className="pasaporte">
                <div className="pas-h"><b>Pasaporte Mágico</b><button onClick={() => setModal(elegido ? 'recompensa' : 'elegir')}>{elegido ? 'Mi recompensa' : 'Recompensa'}</button></div>
                <div className="cats">
                  {Object.entries(CATEGORIAS).map(([k, c]) => (
                    <div key={k} className="cat" style={{ borderColor: c.c }}>
                      <i style={{ background: c.c }}>{c.i}</i>
                      <div><b>{c.n}</b><small>{cuenta(k)}/{MAX}</small><div className="barra"><span style={{ width: `${(cuenta(k) / MAX) * 100}%`, background: c.c }} /></div></div>
                    </div>
                  ))}
                </div>
              </section>

              <h2 className="sec">🎁 Mi regalo</h2>
              {elegido ? (
                <div className="premio sel"><span><strong>{elegido.nombre}</strong><small>en {buscar(elegido.tienda).titulo}</small><small>{estadoElegido}</small></span><button className="ver" onClick={() => setModal('recompensa')}>Ver más</button></div>
              ) : <p className="ayuda">Aún no eliges tu regalo. Usa el botón «Recompensa» del pasaporte cuando completes los sellos de un premio.</p>}

              <h2 className="sec">✨ Premios adicionales</h2>
              {extra.desbloqueado ? (
                <button className="extras-on" onClick={() => setModal('extras')}><b>¡Premios disponibles!</b><small>Visitaste las {extra.total} categorías. Toca para verlos.</small></button>
              ) : (
                <div className="extras-off"><b>🔒 Visita un lugar de cada categoría</b><small>{extra.visitadas}/{extra.total} categorías visitadas</small><div className="barra"><span style={{ width: `${(extra.visitadas / Math.max(1, extra.total)) * 100}%`, background: 'var(--naranja)' }} /></div></div>
              )}
              {error && <p className="error" role="alert">{error}</p>}
            </>
          )}
        </div>
      </div>

      {modal === 'foto' && <EditarFoto onClose={() => setModal(null)} />}
      {modal === 'usuario' && <CambiarUsuario onClose={() => setModal(null)} />}
      {modal === 'extras' && extra.desbloqueado && (
        <ModalServicio simple titulo="¡Premios disponibles!" onClose={() => setModal(null)}>
          <p className="ayuda">Los desbloqueaste por visitar todas las categorías. Muestra esta pantalla en un lugar participante.</p>
          <div className="extras-lista">{PREMIOS_EXTRA.map((x) => <div key={x.id} className="extra"><span aria-hidden="true">{x.icono}</span><strong>{x.nombre}</strong><small>{x.desc}</small></div>)}</div>
        </ModalServicio>
      )}
      {modal === 'elegir' && <ModalServicio simple titulo={recompensa ? 'Regalos' : 'Elige tu regalo'} onClose={() => setModal(null)}><div className="elegir"><ListaRegalos /></div></ModalServicio>}
      {confirmar && (
        <ModalServicio simple titulo="¿Elegir este regalo?" onClose={() => setConfirmar(null)}>
          <p className="modal-p"><b>{confirmar.nombre}</b> en {buscar(confirmar.tienda).titulo}.<br />Una vez elegido <b>no podrás cambiarlo</b>.</p>
          <div className="centrado"><Boton variante="naranja" onClick={confirmarEleccion}>Sí, elegirlo</Boton><Boton variante="gris" onClick={() => setConfirmar(null)}>Cancelar</Boton></div>
        </ModalServicio>
      )}
      {modal === 'recompensa' && elegido && (
        <ModalServicio titulo="Recompensa elegida" onClose={() => setModal(null)}>
          <div className="req">
            <h3>{elegido.nombre}</h3>
            <p>en {buscar(elegido.tienda).titulo}</p>
            <p><b>Para ganar este premio necesitas</b></p>
            {progreso(elegido).map(([k, a, n]) => <div key={k}><i style={{ background: CATEGORIAS[k].c }}>{CATEGORIAS[k].i}</i> {n} sellos en {CATEGORIAS[k].n.toLowerCase()} <small>({a}/{n})</small></div>)}
            <p className="exito">{estadoElegido}</p>
            {completo(elegido) && !yaCanjeado(elegido) && <p className="exito">Muestra esta pantalla en el lugar para canjearlo.</p>}
            {aviso && <p className="exito" role="status">{aviso}</p>}
            <div className="centrado">
              {hayApi && completo(elegido) && !yaCanjeado(elegido) && <Boton variante="azul" onClick={async () => { try { await canjear(elegido.id); setAviso('¡Canje registrado!'); } catch (x) { setAviso(x.message); } }}>Canjear</Boton>}
            </div>
          </div>
        </ModalServicio>
      )}
    </>
  );
}
