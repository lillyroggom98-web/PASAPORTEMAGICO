import ImgLugar from './ImgLugar';

export default function TarjetaLugar({ lugar, onClick }) {
  return (
    <button className="tarjeta" onClick={onClick}>
      <ImgLugar id={lugar.id} />
      <strong>{lugar.nombre}</strong>
      {lugar.precio && <small>{lugar.precio}</small>}
      {lugar.rating >= 0 && <small>★{lugar.rating}</small>}
    </button>
  );
}
