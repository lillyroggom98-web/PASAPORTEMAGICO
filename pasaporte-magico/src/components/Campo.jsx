
import { useId, useState } from 'react';

export default function Campo({ etiqueta, ...p }) {
  const id = useId();
  const [mostrar, setMostrar] = useState(false);
  const esPassword = p.type === 'password';

  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>

      <div className={esPassword ? 'campo-password' : ''}>
        <input
          id={id}
          {...p}
          type={esPassword && mostrar ? 'text' : p.type}
        />

        {esPassword && (
          <button
            type="button"
            className="ojito-password"
            onClick={() => setMostrar(!mostrar)}
            aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            title={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {mostrar ? (
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 7 9 7a15 15 0 0 1-3.1 3.8" />
                <path d="M6.6 6.6C4.2 8.1 3 12 3 12s4 7 9 7a9 9 0 0 0 3-.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
