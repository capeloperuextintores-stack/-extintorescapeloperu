import { coincide, palabrasDe } from '../lib/coincide.ts';
import { EVENTO_PUBLICO, publicoActual } from '../lib/publico.ts';

/** Productos y sus categorías: tipo, texto y clase de fuego se suman; siempre dentro de lo que ve cada público. */
const raiz = document.querySelector<HTMLElement>('[data-catalogo]')!;
const $ = <T extends Element = HTMLElement>(sel: string) => raiz.querySelector<T>(sel)!;
const fichas = [...raiz.querySelectorAll<HTMLElement>('[data-busca]')];
const secciones = [...raiz.querySelectorAll<HTMLElement>('[data-seccion]')];
const tipos = [...raiz.querySelectorAll<HTMLInputElement>('input[name=tipo]')];
const clases = [...raiz.querySelectorAll<HTMLInputElement>('input[name=clase]')];
const caja = raiz.querySelector<HTMLInputElement>('#buscar-producto');
const conteo = $('[data-conteo]');
const limpiar = $('[data-limpiar]');
const clasesDe = new Map(fichas.map((f) => [f, f.querySelector<HTMLElement>('[data-clases]')!.dataset.clases!.split(' ')]));

const elegido = (radios: HTMLInputElement[]) => radios.find((r) => r.checked)?.value ?? '';
const elegir = (radios: HTMLInputElement[], valor: string) => radios.forEach((r) => (r.checked = r.value === valor));

function aplicar(url = true) {
  const publico = publicoActual();
  const suyas = fichas.filter((f) => !f.dataset.para || f.dataset.para === publico);
  // Un tipo que este público no ve deja de estar elegido.
  if (tipos.some((t) => t.checked && ![undefined, publico].includes(t.closest('label')!.dataset.para as typeof publico))) elegir(tipos, '');
  const tipo = elegido(tipos);
  const palabras = palabrasDe(caja?.value ?? '');
  const base = suyas.filter((f) => (!tipo || f.dataset.tipo === tipo) && coincide(f.dataset.busca!, palabras));
  // Solo se ofrecen las clases que hay en lo que se está viendo.
  for (const r of clases) r.closest('label')!.hidden = !!r.value && !r.checked && !base.some((f) => clasesDe.get(f)!.includes(r.value));
  const clase = elegido(clases);
  const quedan = new Set(base.filter((f) => !clase || clasesDe.get(f)!.includes(clase)));
  let n = 0;
  for (const f of fichas) {
    f.hidden = !quedan.has(f);
    // Las que vuelven entran en fila.
    if (!f.hidden) f.style.setProperty('--n', String(n++ % 8));
  }
  for (const s of secciones) s.hidden = !suyas.some((f) => !f.hidden && s.contains(f));
  const filtrado = !!tipo || !!clase || palabras.length > 0;
  conteo.textContent = filtrado ? `${n} de ${suyas.length} productos` : `${suyas.length} ${suyas.length === 1 ? 'producto' : 'productos'}`;
  limpiar.hidden = !filtrado;
  $('[data-vacio]').hidden = n > 0 || !suyas.length;
  if (!url) return;
  const u = new URL(location.href);
  if (clase) u.searchParams.set('clase', clase);
  else u.searchParams.delete('clase');
  history.replaceState(history.state, '', u);
}

raiz.addEventListener('change', (e) => {
  const r = e.target as HTMLInputElement;
  if (r.name === 'tipo') {
    // Elegir un tipo empieza de nuevo: lo escrito y la clase eran de lo anterior.
    if (caja) caja.value = '';
    elegir(clases, '');
    const tira = r.closest<HTMLElement>('.tipos')!;
    const ficha = r.closest('label')!;
    tira.scrollTo({ left: ficha.offsetLeft - (tira.clientWidth - ficha.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  } else if (r.name !== 'clase') return;
  aplicar();
});
caja?.addEventListener('input', () => {
  // Se busca en todo el catálogo, no solo en el tipo abierto.
  elegir(tipos, '');
  elegir(clases, '');
  aplicar();
});
limpiar.addEventListener('click', () => {
  if (caja) caja.value = '';
  elegir(tipos, '');
  elegir(clases, '');
  aplicar();
  // El botón desaparece: el foco pasa a lo primero del panel.
  (tipos[0] ?? caja ?? clases[0])?.focus({ preventScroll: true });
});
window.addEventListener(EVENTO_PUBLICO, () => aplicar());

const pedida = new URL(location.href).searchParams.get('clase') ?? '';
if (clases.some((r) => r.value === pedida)) elegir(clases, pedida);
aplicar(false);
