import { useNavigate } from 'react-router-dom';
import Boton from '../components/Boton';
import hero from '../assets/hero.png';

export default function Inicio() {
  const nav = useNavigate();
  return (
    <section className="caja">
      <img src={hero} alt="" width="190" height="190" />
      <h1 className="tit">¿Ya iniciaste tu Viaje?</h1>
      <Boton onClick={() => nav('/registro')}>¡Regístrate!</Boton>
      <Boton onClick={() => nav('/login')}>Inicio de sesión</Boton>
    </section>
  );
}
