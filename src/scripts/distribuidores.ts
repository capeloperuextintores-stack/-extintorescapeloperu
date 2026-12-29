import { CLAVE, EVENTO, agregar, cambiarCantidad, cargar, crearId, guardar, limitar, quitar } from '../lib/carrito.ts';
import { latir, pintarFotos, volar } from './barra.ts';

const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)!;
const mayor = $('.mayor');
const barra = $('[data-cot-barra]');
const estadoVivo = $('[data-mayor-estado]');
const fichas = [...mayor.querySelectorAll<HTMLElement>('[data-ficha]')];
const idDe = (f: HTMLElement) => crearId('producto', f.dataset.ficha!, f.dataset.opcion!);

// ---- Lo elegido ----

let contados = -1;
function pintar() {
  const { items } = cargar();
  for (const f of fichas) {
    const n = items.find((i) => i.id === idDe(f))?.cantidad ?? 0;
    f.toggleAttribute('data-puesta', n > 0);
    $('[data-cantidades]', f).hidden = !n;
    const campo = $<HTMLInputElement>('[data-cantidad]', f);
    if (campo.value !== String(n)) {
      campo.value = String(n);
      if (contados >= 0) latir(campo);
    }
  }
  const n = items.length;
  barra.hidden = !n;
  pintarFotos($('[data-barra-fotos]'), items.map((i) => `${i.tipo}-${i.slug}`));
  const texto = $('[data-barra-texto]');
  texto.textContent = `${n} en su pedido`;
  if (contados >= 0 && n !== contados) latir(texto);
  contados = n;
  $('[data-mayor-cierre]').textContent = n ? `Revisar mi pedido (${n})` : 'Cotizar por mayor';
}

function poner(f: HTMLElement, cantidad: number) {
  const estado = cargar();
  const id = idDe(f);
  const { ficha: slug, titulo, opcion, nombre } = f.dataset as Record<string, string>;
  const esta = estado.items.some((i) => i.id === id);
  if (!esta && cantidad < 1) return;
  const items =
    cantidad < 1 ? quitar(estado.items, id)
    : esta ? cambiarCantidad(estado.items, id, cantidad)
    : agregar(estado.items, { tipo: 'producto', slug, titulo, opcion, cantidad });
  if (!guardar({ ...estado, items })) {
    // Si el navegador no deja guardar, el producto viaja en la dirección.
    location.href = `/cotizacion/?${new URLSearchParams({ tipo: 'producto', slug, opcion, cantidad: String(cantidad) })}`;
    return;
  }
  estadoVivo.textContent = cantidad < 1 ? `Quitado: ${nombre}.` : `${nombre}: ${limitar(cantidad)} en su pedido.`;
  // Los botones se cambian por la cantidad, y al revés: el foco pasa a lo que queda a la vista.
  if (cantidad < 1) f.querySelector<HTMLElement>('form [type=submit]')?.focus({ preventScroll: true });
  else if (!esta) $('[data-mas]', f).focus({ preventScroll: true });
}

mayor.addEventListener('click', (e) => {
  const boton = (e.target as Element).closest('button');
  const f = boton?.closest<HTMLElement>('[data-ficha]');
  if (!boton || !f) return;
  const n = Number($<HTMLInputElement>('[data-cantidad]', f).value) || 0;
  if (boton.matches('[data-menos]')) poner(f, n - 1);
  else if (boton.matches('[data-mas]')) poner(f, n + 1);
});
// «Cotizar» aquí suma al pedido de la barra, en vez de avisar sobre la foto.
mayor.addEventListener('submit', (e) => {
  const f = (e.target as Element).closest<HTMLElement>('[data-ficha]');
  if (!f) return;
  e.preventDefault();
  e.stopPropagation();
  poner(f, 1);
  volar(f.querySelector<HTMLImageElement>('img[data-vuela]'), barra);
});
mayor.addEventListener('change', (e) => {
  const campo = e.target as HTMLInputElement;
  if (!campo.matches('[data-cantidad]')) return;
  const f = campo.closest<HTMLElement>('[data-ficha]')!;
  poner(f, campo.value.trim() === '0' ? 0 : limitar(campo.value));
  pintar(); // lo escrito fuera de rango se corrige
});
// Al tocar la cantidad, lo que se escribe la reemplaza.
mayor.addEventListener('focusin', (e) => (e.target as Element).matches('[data-cantidad]') && (e.target as HTMLInputElement).select());

window.addEventListener(EVENTO, pintar);
window.addEventListener('storage', (e) => (e.key === CLAVE || e.key === null) && pintar());
window.addEventListener('pageshow', (e) => e.persisted && pintar());

// ---- Buscar entre todos los tipos ----

const caja = $<HTMLInputElement>('#mayor-buscar');
$('[data-mayor-buscador]').hidden = false;
const llano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f\u2060]/g, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase();
const textos = new Map(fichas.map((f) => [f, llano(`${f.dataset.nombre} ${f.dataset.titulo} ${f.closest('[data-grupo]')!.querySelector('h3')!.textContent}`)]));
function buscar() {
  const palabras = llano(caja.value).trim().split(' ').filter(Boolean)
    // «valvulas» también encuentra «válvula».
    .map((p) => (p.length > 4 ? p.replace(/e?s$/, '') : p));
  mayor.toggleAttribute('data-buscando', palabras.length > 0);
  let n = 0;
  for (const [f, t] of textos) {
    // Un número se busca entero: «6» no trae «16».
    const va = palabras.every((p) => (/^\d+$/.test(p) ? new RegExp(`(^|\\D)${p}(\\D|$)`).test(t) : t.includes(p)));
    f.hidden = !va;
    if (va) n++;
  }
  for (const g of mayor.querySelectorAll<HTMLElement>('[data-grupo]')) g.hidden = !g.querySelector('li:not([hidden])');
  $('[data-mayor-nada]').hidden = n > 0;
  estadoVivo.textContent = palabras.length ? `${n} ${n === 1 ? 'resultado' : 'resultados'}.` : '';
}
caja.addEventListener('input', buscar);

// ---- Tipos ----

const radios = [...mayor.querySelectorAll<HTMLInputElement>('input[name=tipo]')];
mayor.addEventListener('change', (e) => {
  const r = e.target as HTMLInputElement;
  if (r.name !== 'tipo') return;
  if (caja.value) {
    caja.value = '';
    buscar();
  }
  const tira = r.closest<HTMLElement>('.tipos')!;
  const ficha = r.closest('label')!;
  tira.scrollTo({ left: ficha.offsetLeft - (tira.clientWidth - ficha.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
/** «Ver repuestos» y los enlaces con #tipo abren ese tipo y bajan a él. */
function irATipo() {
  const r = radios.find((x) => `#${x.value}` === location.hash);
  if (!r) return;
  r.checked = true;
  r.dispatchEvent(new Event('change', { bubbles: true }));
  mayor.scrollIntoView();
}
window.addEventListener('hashchange', irATipo);
document.addEventListener('click', (e) => {
  // Volver a tocar el mismo enlace no cambia la dirección: se atiende aquí.
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (a && a.hash === location.hash) setTimeout(irATipo);
});
irATipo();
pintar();
