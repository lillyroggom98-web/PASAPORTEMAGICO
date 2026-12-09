import { Outlet } from 'react-router-dom';
import FranjaColores from '../components/FranjaColores';
import BarraInferior from '../components/BarraInferior';

export default function LayoutApp() {
  return (
    <div className="pantalla app">
      <FranjaColores />
      <main className="contenido"><Outlet /></main>
      <BarraInferior />
    </div>
  );
}
