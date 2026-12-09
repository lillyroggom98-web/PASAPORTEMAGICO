// Coloca tus fotos en src/assets/lugares/ con el id del lugar: yolotli.jpg, tawita.png, xicotepec.webp ...
const imgs = import.meta.glob('../assets/lugares/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' });
export const imagen = (id) => {
  const k = Object.keys(imgs).find((p) => p.split('/').pop().split('.')[0] === id);
  return k ? imgs[k] : null;
};
