/** Lo que comparten Cotización y Distribuidores al elegir: fotos de la barra, latido y vuelo. */

/** Las últimas cinco fotos: la que ya estaba se conserva, y solo la nueva entra saltando. */
export function pintarFotos(caja: HTMLElement, elegidas: string[]) {
  const claves = [...new Set(elegidas)].slice(-5);
  const puestas = new Map([...caja.querySelectorAll('img')].map((f) => [f.dataset.clave!, f]));
  for (const [k, f] of puestas) if (!claves.includes(k)) f.remove();
  for (const k of claves) {
    if (puestas.has(k)) continue;
    const f = Object.assign(new Image(160, 160), { alt: '', src: `/mini/${k}.webp` });
    f.dataset.clave = k;
    caja.append(f);
  }
}

/** Vuelve a dar el latido aunque ya lo tuviera. */
export function latir(x: HTMLElement) {
  x.classList.remove('late');
  void x.offsetWidth;
  x.classList.add('late');
}

/** La foto de lo elegido vuela hasta la barra. */
export function volar(foto: HTMLImageElement | null | undefined, barra: HTMLElement) {
  if (!foto?.currentSrc || barra.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = foto.getBoundingClientRect();
  const copia = Object.assign(new Image(), { src: foto.currentSrc, alt: '' });
  copia.style.cssText = `position:fixed;z-index:50;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:50%;background:#fff;pointer-events:none`;
  document.body.append(copia);
  const x = barra.querySelector('[data-barra-texto]')!.getBoundingClientRect().left - a.left - a.width / 2;
  const y = innerHeight - 40 - a.top - a.height / 2;
  copia
    .animate([{ scale: 0.8 }, { translate: `${x * 0.35}px ${y * 0.2 - 40}px`, scale: 0.6, offset: 0.4 }, { translate: `${x}px ${y}px`, scale: 0.12, opacity: 0.4 }], { duration: 700, easing: 'ease-in-out' })
    .finished.finally(() => copia.remove());
}
