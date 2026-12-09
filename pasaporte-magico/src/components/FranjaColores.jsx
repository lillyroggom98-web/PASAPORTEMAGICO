export default function FranjaColores({ abajo = false }) {
  return (
    <div className={`franja ${abajo ? 'abajo' : ''}`} aria-hidden="true">
      <span /><span /><span /><span />
    </div>
  );
}
