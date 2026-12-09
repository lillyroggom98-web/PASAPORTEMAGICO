import { NavLink } from 'react-router-dom';
import logo from '../assets/logo.png';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const items = [
  ['/app?foco=1', 'Buscar', <svg key="a" viewBox="0 0 24 24" {...P}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>, true],
  ['/app/favoritos', 'Favoritos', <svg key="b" viewBox="0 0 24 24" {...P}><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z" /></svg>],
  ['/app/perfil', 'Perfil', <svg key="c" viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5c1.5-2.5 9.5-2.5 11 0" /></svg>],
  ['/app/mapa', 'Mapa', <svg key="d" viewBox="0 0 24 24" {...P}><path d="M3 6v14l6-2 6 2 6-2V4l-6 2-6-2-6 2Z" /><path d="M9 4v14M15 6v14" /></svg>],
];

export default function BarraInferior() {
  return (
    <nav className="nav" aria-label="Principal">
      <div className="marca" aria-hidden="true"><img src={logo} alt="" width="44" height="44" /><b>Pasaporte<br />Mágico</b></div>
      {items.map(([to, n, ic, end]) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'on' : '')} aria-label={n}>{ic}<span className="etq">{n}</span></NavLink>
      ))}
    </nav>
  );
}
