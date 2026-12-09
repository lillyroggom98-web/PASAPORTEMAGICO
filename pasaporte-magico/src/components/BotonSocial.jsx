export default function BotonSocial({ children, ...p }) {
  return (
    <button type="button" className="social" {...p}>
      <b className="g" aria-hidden="true">G</b>
      {children}
    </button>
  );
}
