import { CLAVE, EVENTO, cargar } from '../lib/carrito.ts';
import { latir, pintarFotos, volar } from './barra.ts';

/** La barra de lo elegido en páginas con tarjetas de siempre: suma al tocar «Cotizar» y lleva a la lista. */
export function barraDePedido() {
  const barra = document.querySelector<HTMLElement>('[data-cot-barra]')!;
  const texto = barra.querySelector<HTMLElement>('[data-barra-texto]')!;
  let contados = -1;
  const pintar = () => {
    const { items } = cargar();
    const n = items.length;
    barra.hidden = !n;
    pintarFotos(barra.querySelector<HTMLElement>('[data-barra-fotos]')!, items.map((i) => `${i.tipo}-${i.slug}`));
    texto.textContent = `${n} en su cotización`;
    if (contados >= 0 && n !== contados) latir(texto);
    contados = n;
  };
  // El formulario guarda primero; la foto sale cuando la barra ya está a la vista.
  document.addEventListener('submit', (e) => {
    const form = e.target as Element;
    // Cerrar la foto ampliada también es un envío: solo vuela lo que se agrega.
    if (!form.matches('form[data-cotizar]')) return;
    const ficha = form.closest('article');
    const foto = ficha?.querySelector<HTMLImageElement>('[data-activa] img, img[data-vuela]') ?? ficha?.querySelector('img');
    setTimeout(() => volar(foto, barra));
  });
  window.addEventListener(EVENTO, pintar);
  window.addEventListener('storage', (e) => (e.key === CLAVE || e.key === null) && pintar());
  window.addEventListener('pageshow', (e) => e.persisted && pintar());
  pintar();
}
