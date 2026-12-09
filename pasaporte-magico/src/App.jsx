import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RutaPrivada from './components/RutaPrivada';
import LayoutPublico from './layouts/LayoutPublico';
import LayoutApp from './layouts/LayoutApp';
import Splash from './pages/Splash';
import Inicio from './pages/Inicio';
import Acceso from './pages/Acceso';
import Bienvenida from './pages/Bienvenida';
import Busqueda from './pages/Busqueda';
import Pueblo from './pages/Pueblo';
import Detalle from './pages/Detalle';
import Favoritos from './pages/Favoritos';
import Perfil from './pages/Perfil';
import Mapa from './pages/Mapa';

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route element={<LayoutPublico />}>
            <Route path="inicio" element={<Inicio />} />
            <Route path="login" element={<Acceso modo="login" />} />
            <Route path="registro" element={<Acceso modo="registro" />} />
          </Route>
          <Route element={<RutaPrivada />}>
            <Route path="bienvenida" element={<Bienvenida />} />
            <Route path="app" element={<LayoutApp />}>
              <Route index element={<Busqueda />} />
              <Route path="pueblo/:id" element={<Pueblo />} />
              <Route path="lugar/:id" element={<Detalle />} />
              <Route path="favoritos" element={<Favoritos />} />
              <Route path="perfil" element={<Perfil />} />
              <Route path="mapa" element={<Mapa />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
