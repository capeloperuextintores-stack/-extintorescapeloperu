import { CLAVE, EVENTO, EVENTO_AGREGADO, MAX, agregar, avisarAgregado, cambiarCantidad, cargar, crearId, guardar, quitar, type Item } from '../lib/carrito.ts';
import type { Indice } from '../lib/pedido.ts';

const panel = document.querySelector<HTMLDialogElement>('[data-panel-cot]')!;
const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = panel) => raiz.querySelector<T>(sel)!;
const lista = $('[data-lista]');
const vivo = $('[data-vivo]');
const plantilla = $<HTMLTemplateElement>('template[data-fila]');
let reciente = '';

let indice: Indice | undefined;
let pedida: Promise<Indice> | undefined;
/** El catálogo se pide una sola vez, y solo si la persona agrega algo. */
const pedirIndice = () =>
  (pedida ??= fetch('/pedido.json')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((i: Indice) => (indice = i))
    .catch((e) => {
      pedida = undefined; // que se pueda reintentar
      throw e;
    }));

const rotulo = (i: Item) => (i.opcion ? `${i.titulo} (${i.opcion})` : i.titulo);

function fila(item: Item): HTMLElement {
  const li = plantilla.content.firstElementChild!.cloneNode(true) as HTMLElement;
  li.dataset.id = item.id;
  const entrada = indice?.[`${item.tipo}:${item.slug}`];
  const titulo = $<HTMLAnchorElement>('[data-titulo]', li);
  titulo.textContent = item.titulo;
  if (entrada) titulo.href = entrada.href;
  const foto = $<HTMLImageElement>('[data-foto]', li);
  foto.addEventListener('error', () => (foto.hidden = true));
  foto.src = `/mini/${item.tipo}-${item.slug}.webp`;
  $('[data-opcion]', li).textContent = item.opcion || (entrada?.opciones.length ? 'La capacidad u opción se elige en el siguiente paso' : item.tipo === 'servicio' ? 'Servicio' : '');
  if (item.id === reciente) {
    li.dataset.reciente = '';
    const nuevo = $('[data-nuevo]', li);
    nuevo.hidden = false;
    $('span', nuevo).textContent = 'Agregado a su lista';
  }
  $('[data-cantidad]', li).textContent = String(item.cantidad);
  $('[data-quitar]', li).setAttribute('aria-label', `Quitar ${rotulo(item)}`);
  const menos = $('[data-menos]', li);
  menos.setAttribute('aria-label', `Restar uno a ${rotulo(item)}`);
  menos.setAttribute('aria-disabled', String(item.cantidad <= 1));
  const mas = $('[data-mas]', li);
  mas.setAttribute('aria-label', `Sumar uno a ${rotulo(item)}`);
  mas.setAttribute('aria-disabled', String(item.cantidad >= MAX));
  return li;
}

function pintar() {
  const { items } = cargar();
  const n = items.length;
  // Lo recién agregado va primero; lo demás, de lo último a lo primero.
  const orden = [...items].reverse().sort((a, b) => Number(b.id === reciente) - Number(a.id === reciente));
  // Al rehacer la lista, el foco vuelve al mismo botón.
  const activo = lista.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
  const id = activo?.closest<HTMLElement>('[data-id]')?.dataset.id;
  const cual = ['data-menos', 'data-mas', 'data-quitar', 'data-titulo'].find((a) => activo?.hasAttribute(a));
  lista.replaceChildren(...orden.map(fila));
  if (id && cual) (lista.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"] [${cual}]`) ?? $('#panel-cot-titulo')).focus({ preventScroll: true });
  $('[data-cuenta]').textContent = n ? `${n} en su lista` : '';
  for (const x of ['[data-nota]', '[data-seguir]']) $(x).hidden = !n;
  $('[data-vacia]').hidden = n > 0;
}

function abrir(id: string) {
  reciente = id;
  pintar();
  $('[data-cuerpo]').scrollTop = 0;
  if (!panel.open) {
    document.documentElement.style.setProperty('--ancho-barra', `${innerWidth - document.documentElement.clientWidth}px`);
    panel.showModal();
  }
  if (!indice) pedirIndice().then(pintar, () => {});
}
window.addEventListener(EVENTO_AGREGADO, (e) => abrir((e as CustomEvent<string>).detail));

const refrescar = () => panel.open && pintar();
window.addEventListener(EVENTO, refrescar);
window.addEventListener('storage', (e) => (e.key === CLAVE || e.key === null) && refrescar());
// Al volver con «atrás», la barra no queda abierta sobre la página.
window.addEventListener('pagehide', () => panel.close());

panel.addEventListener('click', (e) => {
  const el = e.target as Element;
  // Tocar fuera cierra: el fondo oscuro cuenta como el propio <dialog>.
  if (el === panel || el.closest('[data-cerrar]')) return panel.close();
  const boton = el.closest<HTMLElement>('[data-menos], [data-mas], [data-quitar]');
  const id = boton?.closest<HTMLElement>('[data-id]')?.dataset.id;
  if (!boton || !id || boton.getAttribute('aria-disabled') === 'true') return;
  const estado = cargar();
  const item = estado.items.find((i) => i.id === id);
  if (!item) return pintar();
  if (boton.matches('[data-quitar]')) {
    guardar({ ...estado, items: quitar(estado.items, id) });
    vivo.textContent = `Quitado: ${rotulo(item)}.`;
  } else {
    const n = item.cantidad + (boton.matches('[data-mas]') ? 1 : -1);
    guardar({ ...estado, items: cambiarCantidad(estado.items, id, n) });
    vivo.textContent = `${rotulo(item)}: ${n}.`;
  }
});

// Los enlaces «Cotizar» de un servicio también suman aquí. Si algo falla, siguen llevando a la página de cotización.
document.addEventListener('click', async (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/cotizacion/?tipo=servicio"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  try {
    const slug = new URL(a.href).searchParams.get('slug') ?? '';
    const entrada = (await pedirIndice())[`servicio:${slug}`];
    if (!entrada) throw new Error(slug);
    const opcion = entrada.opciones.length === 1 ? entrada.opciones[0] : '';
    const estado = cargar();
    if (!guardar({ ...estado, items: agregar(estado.items, { tipo: 'servicio', slug, titulo: entrada.titulo, opcion, cantidad: 1 }) })) throw new Error('sin guardar');
    avisarAgregado(crearId('servicio', slug, opcion));
  } catch {
    location.href = a.href;
  }
});
