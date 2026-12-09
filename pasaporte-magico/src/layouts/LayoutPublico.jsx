import { Outlet } from 'react-router-dom';
import FranjaColores from '../components/FranjaColores';

export default function LayoutPublico() {
  return (
    <div className="pantalla publico">
      <FranjaColores />
      <main className="centro"><Outlet /></main>
      <FranjaColores abajo />
    </div>
  );
}
