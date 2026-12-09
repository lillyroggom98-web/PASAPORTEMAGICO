import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import Encabezado from '../components/Encabezado';
import ModalServicio from '../components/ModalServicio';
import Boton from '../components/Boton';
import { useAuth } from '../context/AuthContext';
import { buscar } from '../data/lugares';
import ImgLugar from '../components/ImgLugar';

const Fb = () => <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2" /><path fill="#fff" d="M13.4 20v-6.6h2.2l.4-2.6h-2.6V9.2c0-.8.3-1.3 1.4-1.3H16V5.6c-.3 0-1.1-.1-2-.1-2.1 0-3.4 1.2-3.4 3.500v1.800H8.400v2.600h2.200V20z" /></svg>;
const Ig = () => <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset=".35" stopColor="#FA7E1E" /><stop offset=".6" stopColor="#D62976" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6" fill="url(#ig)" /><rect x="6" y="6" width="12" height="12" rx="3.600" fill="none" stroke="#fff" strokeWidth="1.700" /><circle cx="12" cy="12" r="2.900" fill="none" stroke="#fff" strokeWidth="1.700" /><circle cx="16.200" cy="7.800" r="1" fill="#fff" /></svg>;
const Web = () => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1D4A8C" strokeWidth="1.800" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20" /></svg>;
const Red = ({ ic, red, nombre }) => <Fila ic={ic}><a className="red" href={red[1]} target="_blank" rel="noopener noreferrer" aria-label={`${nombre}: ${red[0]}`}>{red[0]}</a></Fila>;
const Fila = ({ ic, children }) => <div className="dato"><span className="ic">{ic}</span><div>{children}</div></div>;
const opiniones = ['Increíbles personas, llámenles para agendar una cita y sientan esa bienvenida cálida como nosotros donde comparten un poco de Xicotepec y sus alrededores.', 'Excelente atención y un lugar muy recomendable para conocer el Pueblo Mágico.', 'Una experiencia muy agradable, volveré con mi familia.'];

export default function Detalle() {
  const l = buscar(useParams().id);
  const { favs, sellos, alternarFav, sellar, usuario } = useAuth();
  const [horario, setHorario] = useState(false);
  const [serv, setServ] = useState(null);
  const [pide, setPide] = useState(false);
  const [cod, setCod] = useState('');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  if (!l) return <Navigate to="/app" replace />;
  const sellado = sellos.some((s) => s.lugar === l.id);
  const validar = async (e) => {
    e.preventDefault();
    try {
      await sellar(l.id, cod.trim());
      setErr(''); setCod(''); setPide(false); setOk(true);
    } catch (x) {
      setErr(x.message);
    }
  };
  const compartir = () => (navigator.share ? navigator.share({ title: l.nombre, url: location.href }) : navigator.clipboard?.writeText(location.href));

  return (
    <>
      <Encabezado compartir={compartir} favorito={favs.includes(l.id)} onFav={() => alternarFav(l.id)} />
      <div className="dos-col">
      <div className="col-a">
      <ImgLugar id={l.id} className="img grande" />
      <h1 className="nombre">{l.titulo}</h1>
      <p className="desc">{l.desc}</p>
      <p className="rate">★{l.rating} • {l.ops} opiniones</p>
      <div className="datos">
        <Fila ic="📍">{l.dir}</Fila>
        <Fila ic="🕒">
          <button className="hor" onClick={() => setHorario(!horario)} aria-expanded={horario}>Horarios {horario ? '▴' : '▾'}</button>
          {horario && <table className="tabla"><tbody>{l.horario.map(([d, h]) => <tr key={d}><td>{d}</td><td>{h}</td></tr>)}</tbody></table>}
        </Fila>
        {l.redes.fb && <Red ic={<Fb />} red={l.redes.fb} nombre="Facebook" />}
        {l.redes.ig && <Red ic={<Ig />} red={l.redes.ig} nombre="Instagram" />}
        {l.redes.web && <Red ic={<Web />} red={l.redes.web} nombre="Página web" />}
        {l.tel && <Fila ic="📞"><a href={`tel:${l.tel.replace(/\s/g, '')}`}>{l.tel}</a></Fila>}
      </div>
      </div>
      <div className="col-b">
      <h2 className="sec linea">{l.tit}</h2>
      <div className="servs">
        {l.serv.map((s) => (
          <button key={s.n} className="serv" onClick={() => setServ(s)}>
            <span><strong>{s.n}</strong><small>Conoce más →</small></span>
            {s.p && <b>${s.p}</b>}
          </button>
        ))}
      </div>
      {l.ops > 0 && (
        <>
          <h2 className="sec linea">★ {l.rating} • {l.ops} calificaciones</h2>
          <div className="fila">{opiniones.map((o, i) => <div key={i} className="resena"><b>turista {i + 1}</b><p>{o}</p></div>)}</div>
        </>
      )}
      <div className="sellar">
        <Boton variante={sellado ? 'gris' : 'naranja'} disabled={sellado} onClick={() => { setErr(''); setCod(''); setPide(true); }}>
          {sellado ? '✓ Sello obtenido' : 'Sellar mi visita'}
        </Boton>
        {ok && <small className="exito" role="status">¡Sello agregado a tu pasaporte!</small>}
        <small>Sesión: {usuario.nombre}</small>
      </div>
      </div>
      </div>
      {pide && (
        <ModalServicio simple titulo="Código del lugar" onClose={() => setPide(false)}>
          <form className="form cod" onSubmit={validar}>
            <p className="modal-p">Pide al encargado de {l.titulo} el código secreto para validar tu visita.</p>
            <input value={cod} onChange={(e) => setCod(e.target.value)} placeholder="Escribe el código" aria-label="Código secreto" autoFocus autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40} />
            {err && <p className="error" role="alert">{err}</p>}
            <Boton tipo="submit" variante="naranja">Validar sello</Boton>
          </form>
        </ModalServicio>
      )}
      {serv && <ModalServicio titulo={serv.n} desc={serv.d} items={serv.items} precio={serv.p} onClose={() => setServ(null)} />}
    </>
  );
}
