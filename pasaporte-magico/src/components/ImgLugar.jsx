import { useEffect, useState } from 'react';
import { imagen } from '../data/imagen';

// Foto de un lugar. Si la carga falla (red inestable, cambio a modo móvil de DevTools, caché del service worker…)
// reintenta hasta 3 veces con un parámetro distinto (evita reutilizar una respuesta mala de la caché) y lo vuelve a
// intentar cuando regresa la conexión. Si aun así no carga, muestra el recuadro gris
// en lugar del ícono de imagen rota. Si no existe la foto, muestra el recuadro gris.
const MAX = 3;
export default function ImgLugar({ id, className = 'img', alt = '' }) {
  const src = imagen(id);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!src) return;
    const reintentar = () => setIntento((n) => (n > MAX ? 1 : n)); // solo si estaba rota
    addEventListener('online', reintentar);
    return () => removeEventListener('online', reintentar);
  }, [src]);

  if (!src || intento > MAX) return <div className={`${className} ph`} role={alt ? 'img' : undefined} aria-label={alt || undefined} />;
  const url = intento ? `${src}${src.includes('?') ? '&' : '?'}r=${intento}` : src;
  return (
    <img
      key={intento}
      src={url}
      alt={alt}
      className={className}
      decoding="async"
      onError={() => setTimeout(() => setIntento((n) => n + 1), 400 * (intento + 1))}
    />
  );
}
