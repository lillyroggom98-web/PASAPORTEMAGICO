import { useNavigate } from 'react-router-dom';
import Encabezado from '../components/Encabezado';
import { useAuth } from '../context/AuthContext';
import { CATEGORIAS, PUEBLO } from '../data/lugares';
import ImgLugar from '../components/ImgLugar';

export default function Pueblo() {
  const nav = useNavigate();
  const { favs, alternarFav } = useAuth();
  const compartir = () => (navigator.share ? navigator.share({ title: PUEBLO.nombre, url: location.href }) : navigator.clipboard?.writeText(location.href));
  return (
    <>
      <Encabezado compartir={compartir} favorito={favs.includes(PUEBLO.id)} onFav={() => alternarFav(PUEBLO.id)} />
      <div className="dos-col">
      <div className="col-a">
      <ImgLugar id={PUEBLO.id} className="img grande" />
      <h1 className="nombre">{PUEBLO.nombre}</h1>
      <p className="desc">{PUEBLO.desc}</p>
      <p className="rate">★{PUEBLO.rating}</p>
      </div>
      <div className="col-b">
      <h2 className="sec linea">Catálogo</h2>
      <div className="fila">
        {PUEBLO.catalogo.map(([k, n, d]) => (
          <button key={k} className="tarjeta ancha" onClick={() => nav(`/app?cat=${k}`)}>
            <span className="emo" aria-hidden="true">{CATEGORIAS[k].i}</span>
            <strong>{n}</strong><small className="txt">{d}</small><small>Conocer más</small>
          </button>
        ))}
      </div>
      </div>
      </div>
    </>
  );
}
