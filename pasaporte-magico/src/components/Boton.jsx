export default function Boton({ children, variante = 'azul', tipo = 'button', ...p }) {
  return <button type={tipo} className={`btn btn-${variante}`} {...p}>{children}</button>;
}
