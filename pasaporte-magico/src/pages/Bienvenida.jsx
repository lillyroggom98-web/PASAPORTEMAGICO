import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FranjaColores from '../components/FranjaColores';

export default function Bienvenida() {
  const nav = useNavigate();
  const { usuario } = useAuth();
  useEffect(() => {
    const t = setTimeout(() => nav('/app', { replace: true }), 3000);
    return () => clearTimeout(t);
  }, [nav]);
  return (
    <div className="pantalla publico">
      <FranjaColores />
      <main className="centro bienv">
        <h1>Bienvenido viajero</h1>
        <h2>{usuario.nombre.toUpperCase()}</h2>
        <h3>Comencemos a tus aventuras</h3>
        <p>Recolecta los sellos de tus viajes</p>
      </main>
      <FranjaColores abajo />
    </div>
  );
}
