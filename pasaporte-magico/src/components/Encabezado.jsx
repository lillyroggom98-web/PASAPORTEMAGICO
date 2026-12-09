import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const Atras = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D4A8C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
);

// Con "titulo": logo + título (Búsqueda / Perfil). Sin "titulo": barra con volver, compartir y favorito.
export default function Encabezado({ titulo, color = '#1D4A8C', volver, compartir, favorito, onFav, derecha }) {
  const nav = useNavigate();
  if (titulo)
    return (
      <header className="enc">
        <img src={logo} alt="" width="38" height="38" />
        <h1 style={{ color }}>{titulo}</h1>
        {derecha}
      </header>
    );
  return (
    <header className="enc barra-acc">
      <button className="icono" aria-label="Volver" onClick={() => nav(-1)}><Atras /></button>
      {volver ? <span className="enc-t">{volver}</span> : <span />}
      <span className="der">
        {compartir && <button className="icono" aria-label="Compartir" onClick={compartir}>⇪</button>}
        {onFav && <button className="icono corazon" aria-label="Favorito" aria-pressed={favorito} onClick={onFav}>{favorito ? '♥' : '♡'}</button>}
      </span>
    </header>
  );
}
