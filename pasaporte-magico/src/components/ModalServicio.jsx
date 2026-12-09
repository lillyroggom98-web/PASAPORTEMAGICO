import { useEffect } from 'react';

const Atras = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D4A8C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
);

// simple: sin recuadro de imagen ni leyenda de precios (formularios, listas de selección)
export default function ModalServicio({ titulo, desc, items, precio, onClose, children, simple = false }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [onClose]);
  return (
    <div className="fondo" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h">
          <button className="icono" aria-label="Cerrar" onClick={onClose}><Atras /></button>
          <h2>{titulo}</h2>
        </div>
        {desc && <p className="modal-p">{desc}</p>}
        {items && (
          <ul className="lista">
            {items.map((t) => (t.endsWith(':') ? <li key={t} className="sub">{t.slice(0, -1)}</li> : <li key={t}>{t}</li>))}
          </ul>
        )}
        {children}
        {precio && <p className="precio">Precio de ruta: <b>${precio}MXN</b></p>}
        {!simple && <small className="nota">Contáctanos para conocer los precios</small>}
      </div>
    </div>
  );
}
