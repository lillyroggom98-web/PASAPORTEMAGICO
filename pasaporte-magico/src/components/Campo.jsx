import { useId } from 'react';
export default function Campo({ etiqueta, ...p }) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} {...p} />
    </div>
  );
}
