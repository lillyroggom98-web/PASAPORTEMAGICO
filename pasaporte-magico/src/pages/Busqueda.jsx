import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Encabezado from '../components/Encabezado';
import TarjetaLugar from '../components/TarjetaLugar';
import { CATEGORIAS, ESTADOS, LUGARES, PUEBLO } from '../data/lugares';
import ImgLugar from '../components/ImgLugar';

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Índice de búsqueda: nombre, descripción, categoría, servicios y productos del menú
const INDICE = LUGARES.map((l) => ({
  l,
  txt: norm([l.titulo, l.nombre, l.desc, CATEGORIAS[l.cat].n, ...l.serv.flatMap((s) => [s.n, s.d || '', ...(s.items || [])])].join(' ')),
}));

export default function Busqueda() {
  const nav = useNavigate();
  const loc = useLocation();
  const [sp, setSp] = useSearchParams();
  const cat = sp.get('cat');
  const [menu, setMenu] = useState(null);
  const [q, setQ] = useState('');
  const ref = useRef(null);
  const abre = (m) => setMenu(menu === m ? null : m);

  // El ícono de la lupa del menú inferior lleva aquí y enfoca el buscador
  useEffect(() => {
    if (sp.get('foco')) ref.current?.focus();
    // eslint-disable-next-line
  }, [loc.key]);

  const palabras = norm(q).split(/\s+/).filter(Boolean);
  const resultados = useMemo(() => INDICE.filter((x) => palabras.every((p) => x.txt.includes(p))).map((x) => x.l), [q]); // eslint-disable-line
  const pueblo = palabras.length > 0 && palabras.every((p) => norm(`${PUEBLO.nombre} ${PUEBLO.desc} pueblo magico puebla`).includes(p));
  const secciones = Object.entries(CATEGORIAS).filter(([k]) => !cat || k === cat);

  return (
    <>
      <Encabezado titulo="Búsqueda" />
      <form className="buscador" role="search" onSubmit={(e) => e.preventDefault()}>
        <input ref={ref} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lugares, platillos, productos…" aria-label="Buscar lugares" enterKeyHint="search" />
        {q && <button type="button" aria-label="Borrar búsqueda" onClick={() => { setQ(''); ref.current?.focus(); }}>✕</button>}
      </form>

      {palabras.length > 0 ? (
        <section aria-live="polite">
          <h2 className="sec">{resultados.length + (pueblo ? 1 : 0)} resultado(s)</h2>
          {resultados.length + (pueblo ? 1 : 0) === 0 ? (
            <p className="vacio">No encontramos nada con “{q}”. Prueba con otra palabra, como café, tacos o artesanías.</p>
          ) : (
            <div className="rejilla">
              {pueblo && (
                <button className="tarjeta" onClick={() => nav(`/app/pueblo/${PUEBLO.id}`)}>
                  <ImgLugar id={PUEBLO.id} />
                  <strong>{PUEBLO.nombre}</strong><small>Pueblo Mágico · ★{PUEBLO.rating}</small>
                </button>
              )}
              {resultados.map((l) => <TarjetaLugar key={l.id} lugar={l} onClick={() => nav(`/app/lugar/${l.id}`)} />)}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="filtros">
            <button onClick={() => abre('e')} aria-expanded={menu === 'e'}>Estados ▾</button>
            <button onClick={() => abre('c')} aria-expanded={menu === 'c'}>Catálogo ▾</button>
          </div>
          {menu === 'e' && (
            <div className="panel">
              {ESTADOS.map((e) => (
                <div key={e.nombre}>
                  <b>{e.nombre}</b>
                  {e.pueblos.map((p) => <button key={p.id} onClick={() => nav(`/app/pueblo/${p.id}`)}>{p.nombre}</button>)}
                </div>
              ))}
            </div>
          )}
          {menu === 'c' && (
            <div className="panel">
              <button onClick={() => { setSp({}); setMenu(null); }}>Todo</button>
              {Object.entries(CATEGORIAS).map(([k, c]) => <button key={k} onClick={() => { setSp({ cat: k }); setMenu(null); }}>{c.n}</button>)}
            </div>
          )}
          {!cat && (
            <section>
              <h2 className="sec">Lugares que puedes visitar</h2>
              <div className="fila">
                <button className="tarjeta" onClick={() => nav(`/app/pueblo/${PUEBLO.id}`)}>
                  <ImgLugar id={PUEBLO.id} />
                  <strong>{PUEBLO.nombre}</strong><small>★{PUEBLO.rating}</small>
                </button>
              </div>
            </section>
          )}
          {secciones.map(([k, c]) => (
            <section key={k}>
              <h2 className="sec">{c.n}</h2>
              <div className="fila">
                {LUGARES.filter((l) => l.cat === k).map((l) => <TarjetaLugar key={l.id} lugar={l} onClick={() => nav(`/app/lugar/${l.id}`)} />)}
              </div>
            </section>
          ))}
        </>
      )}
    </>
  );
}
