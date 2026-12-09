import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import hero from '../assets/hero.png';

export default function Splash() {
  const nav = useNavigate();
  const { usuario, cargando } = useAuth();
  useEffect(() => {
    if (cargando) return;
    const t = setTimeout(() => nav(usuario ? '/app' : '/inicio', { replace: true }), 2600);
    return () => clearTimeout(t);
  }, [cargando, usuario, nav]);
  return (
    <div className="pantalla splash">
      <img src={hero} alt="Pasaporte Mágico" className="logo-anim" width="180" height="180" />
    </div>
  );
}
