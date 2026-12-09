import { useNavigate } from 'react-router-dom';
import Encabezado from '../components/Encabezado';
import TarjetaLugar from '../components/TarjetaLugar';
import { useAuth } from '../context/AuthContext';
import { LUGARES } from '../data/lugares';

export default function Favoritos() {
  const nav = useNavigate();
  const { favs } = useAuth();
  const lista = LUGARES.filter((l) => favs.includes(l.id));
  return (
    <>
      <Encabezado titulo="Favoritos" color="#E6007E" />
      {lista.length === 0 ? (
        <p className="vacio">Aún no tienes favoritos. Toca el corazón en un lugar para guardarlo aquí.</p>
      ) : (
        <div className="rejilla">{lista.map((l) => <TarjetaLugar key={l.id} lugar={l} onClick={() => nav(`/app/lugar/${l.id}`)} />)}</div>
      )}
    </>
  );
}
