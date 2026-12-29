import { CLAVE, EVENTO, cargar } from '../lib/carrito.ts';
import { latir, pintarFotos } from './barra.ts';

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
  window.addEventListener(EVENTO, pintar);
  window.addEventListener('storage', (e) => (e.key === CLAVE || e.key === null) && pintar());
  window.addEventListener('pageshow', (e) => e.persisted && pintar());
  pintar();
}
