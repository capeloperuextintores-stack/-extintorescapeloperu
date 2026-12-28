import {
  EVENTO,
  CLAVE,
  agregar,
  cambiarCantidad,
  cambiarOpcion,
  cargar,
  enlaceCotizacion,
  erroresCliente,
  guardar,
  limitar,
  quitar,
  serializar,
  vacio,
} from '../lib/carrito.ts';
import { EVENTO_PUBLICO, opcionesDePublico, publicoActual } from '../lib/publico.ts';
import type { Cliente, Estado, Item, Tipo } from '../lib/carrito.ts';

interface Entrada { titulo: string; href: string; opciones: string[] }
const datos: { whatsapp: string; saludoDistribuidor?: string; urlWeb: string; indice: Record<string, Entrada> } = JSON.parse(
  document.getElementById('cot-datos')!.textContent!,
);

const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)!;
const vacia = $('[data-cot-vacia]');
const lista = $('[data-cot-lista]');
const sugeridos = $('[data-cot-sugeridos]');
const sugeridosPanel = $('[data-cot-sugeridos-panel]');
const abrirSugeridos = $('[data-cot-abrir]');
const panelForm = $('[data-cot-form]');
const deshacerPanel = $('[data-cot-deshacer]');
const estadoVivo = $('[data-cot-estado]');
const plantilla = $<HTMLTemplateElement>('template[data-cot-fila]');
const form = $<HTMLFormElement>('#cot-formulario');
const campos = {
  nombre: $<HTMLInputElement>('#cot-nombre'),
  ruc: $<HTMLInputElement>('#cot-ruc'),
  empresa: $<HTMLInputElement>('#cot-empresa'),
  rubro: $<HTMLSelectElement>('#cot-rubro'),
  distrito: $<HTMLInputElement>('#cot-distrito'),
  comentario: $<HTMLTextAreaElement>('#cot-comentario'),
} satisfies Record<keyof Cliente, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
const claves = Object.keys(campos) as (keyof Cliente)[];
const comentarioOpcional = $('[data-comentario-opcional]');
const largo = $('[data-cot-largo]');
const enviado = $('[data-cot-enviado]');
const enlaceWa = $<HTMLAnchorElement>('[data-enlace-wa]');
const h1 = $('h1');

let previo: Estado | null = null; // para "Deshacer"
let firmaEnvio = ''; // estado en el momento de enviar; si cambia, el enlace de respaldo queda obsoleto

const mayorista = () => publicoActual() === 'distribuidor';

function marcarError(k: keyof Cliente, texto = '') {
  const p = $(`#cot-${k}-error`);
  p.textContent = texto;
  p.hidden = !texto;
  if (texto) campos[k].setAttribute('aria-invalid', 'true');
  else campos[k].removeAttribute('aria-invalid');
}

/** Con la lista ya empezada, lo que se agrega con un toque queda cerrado y debajo de ella. */
function plegar(cerrado: boolean) {
  abrirSugeridos.hidden = !cerrado;
  sugeridosPanel.hidden = cerrado;
  if (cerrado) lista.after(sugeridos);
  else lista.before(sugeridos);
}

const anunciar = (t: string) => {
  estadoVivo.textContent = t;
};
const rotulo = (i: Pick<Item, 'titulo' | 'opcion'>) => (i.opcion ? `${i.titulo} (${i.opcion})` : i.titulo);

function procesarQuery() {
  if (!location.search) return;
  const q = new URLSearchParams(location.search);
  const tipo = q.get('tipo');
  const slug = q.get('slug') ?? '';
  const entrada = tipo === 'producto' || tipo === 'servicio' ? datos.indice[`${tipo}:${slug}`] : undefined;
  if (entrada && (tipo === 'producto' || tipo === 'servicio')) {
    const pedida = q.get('opcion') ?? '';
    const opcion = entrada.opciones.includes(pedida) ? pedida : (entrada.opciones[0] ?? '');
    const cantidad = limitar(q.get('cantidad'));
    const estado = cargar();
    guardar({ ...estado, items: agregar(estado.items, { tipo, slug, titulo: entrada.titulo, opcion, cantidad }) });
    anunciar(`Agregado: ${cantidad} × ${rotulo({ titulo: entrada.titulo, opcion })}.`);
  }
  history.replaceState(null, '', '/cotizacion/');
}

function crearFila(item: Item): HTMLLIElement {
  const li = plantilla.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
  const entrada = datos.indice[`${item.tipo}:${item.slug}`];
  li.dataset.id = item.id;

  const titulo = $('[data-titulo]', li);
  titulo.textContent = item.titulo;
  if (entrada) titulo.setAttribute('href', entrada.href);
  else {
    const span = document.createElement('span');
    span.className = 'font-semibold text-marca';
    span.textContent = item.titulo;
    titulo.replaceWith(span);
  }

  const select = $<HTMLSelectElement>('[data-opcion-select]', li);
  const etiquetaSelect = $('[data-opcion-etiqueta]', li);
  const texto = $('[data-opcion-texto]', li);
  // Cargado o vacío según quién compra; lo ya elegido se conserva.
  const suyas = opcionesDePublico(entrada?.opciones ?? [], publicoActual());
  const opciones = suyas.includes(item.opcion) ? suyas : [item.opcion, ...suyas];
  if (suyas.length > 0 && opciones.length >= 2) {
    for (const o of opciones) select.append(new Option(o || 'Aún no lo sé', o, false, o === item.opcion));
    select.value = item.opcion;
    texto.hidden = true;
  } else {
    etiquetaSelect.hidden = true;
    texto.textContent = item.opcion;
    texto.hidden = !item.opcion;
  }

  const cant = $<HTMLInputElement>('[data-cantidad]', li);
  cant.value = String(item.cantidad);
  cant.setAttribute('aria-label', `Cantidad de ${rotulo(item)}`);
  $('[data-menos]', li).setAttribute('aria-label', `Restar uno a ${rotulo(item)}`);
  $('[data-mas]', li).setAttribute('aria-label', `Sumar uno a ${rotulo(item)}`);
  $('[data-quitar]', li).setAttribute('aria-label', `Quitar ${rotulo(item)}`);
  return li;
}

const ATRIBUTOS = ['data-menos', 'data-mas', 'data-quitar', 'data-cantidad', 'data-opcion-select'];
const filas = () => [...lista.querySelectorAll<HTMLLIElement>('li[data-id]')];

function render() {
  const estado = cargar();
  const activo = document.activeElement as HTMLElement | null;
  const fila = activo?.closest('li[data-id]') as HTMLLIElement | null;
  const posicion = fila ? filas().indexOf(fila) : -1;
  const atributo = activo ? ATRIBUTOS.find((a) => activo.matches(`[${a}]`)) : undefined;

  const hay = estado.items.length > 0;
  vacia.hidden = hay;
  lista.hidden = !hay;
  // Solo si estaba cerrado: moverlo otra vez le quitaría el foco al botón pulsado.
  if (!hay && sugeridosPanel.hidden) plegar(false);
  for (const b of sugeridosPanel.querySelectorAll<HTMLElement>('[data-sugerido]')) {
    b.setAttribute('aria-pressed', String(estado.items.some((i) => `${i.tipo}:${i.slug}` === b.dataset.sugerido)));
  }
  // También se puede pedir por escrito, sin armar la lista.
  panelForm.hidden = false;
  comentarioOpcional.hidden = !hay || (mayorista() && estado.cliente.rubro === 'Otro');
  if (hay) deshacerPanel.hidden = true;
  for (const tipo of ['producto', 'servicio'] as Tipo[]) {
    const bloque = $(`[data-cot-bloque="${tipo}"]`);
    const items = estado.items.filter((i) => i.tipo === tipo);
    bloque.hidden = items.length === 0;
    $('ul', bloque).replaceChildren(...items.map(crearFila));
  }

  if (posicion >= 0 && atributo) {
    const destino = filas()[Math.min(posicion, filas().length - 1)];
    destino?.querySelector<HTMLElement>(`[${atributo}]`)?.focus();
  }

  for (const k of claves) {
    if (document.activeElement !== campos[k]) campos[k].value = estado.cliente[k];
  }
  if (firmaEnvio && serializar(estado) !== firmaEnvio) {
    enviado.hidden = true;
    largo.hidden = true;
    firmaEnvio = '';
  }
}

function cambiar(fn: (items: Item[]) => Item[]) {
  const estado = cargar();
  guardar({ ...estado, items: fn(estado.items) });
}

sugeridosPanel.addEventListener('click', (e) => {
  const clave = (e.target as Element).closest<HTMLElement>('[data-sugerido]')?.dataset.sugerido;
  const entrada = clave && datos.indice[clave];
  if (!entrada) return;
  const [tipo, slug] = clave.split(':') as [Tipo, string];
  const esta = cargar().items.some((i) => i.tipo === tipo && i.slug === slug);
  // Entra sin capacidad: se elige en la lista, o queda «Aún no lo sé» y se conversa por WhatsApp.
  cambiar((x) => (esta ? x.filter((i) => i.tipo !== tipo || i.slug !== slug) : agregar(x, { tipo, slug, titulo: entrada.titulo, opcion: '', cantidad: 1 })));
  anunciar(`${esta ? 'Quitado' : 'Agregado'}: ${entrada.titulo}.`);
});

abrirSugeridos.addEventListener('click', () => {
  abrirSugeridos.hidden = true;
  sugeridosPanel.hidden = false;
  $('[data-sugerido]', sugeridosPanel).focus();
});

lista.addEventListener('click', (e) => {
  const boton = (e.target as Element).closest('button');
  const li = boton?.closest<HTMLLIElement>('li[data-id]');
  if (!boton || !li) return;
  const id = li.dataset.id!;
  const item = cargar().items.find((i) => i.id === id);
  if (!item) return;
  if (boton.matches('[data-menos]')) cambiar((x) => cambiarCantidad(x, id, item.cantidad - 1));
  else if (boton.matches('[data-mas]')) cambiar((x) => cambiarCantidad(x, id, item.cantidad + 1));
  else if (boton.matches('[data-quitar]')) {
    const posicion = filas().indexOf(li);
    cambiar((x) => quitar(x, id));
    anunciar(`Quitado: ${rotulo(item)}.`);
    const restantes = filas();
    const siguiente = restantes[Math.min(posicion, restantes.length - 1)];
    (siguiente?.querySelector<HTMLElement>('[data-quitar]') ?? h1).focus();
  }
});

lista.addEventListener('change', (e) => {
  const el = e.target as HTMLElement;
  const id = el.closest<HTMLLIElement>('li[data-id]')?.dataset.id;
  if (!id) return;
  if (el.matches('[data-cantidad]')) cambiar((x) => cambiarCantidad(x, id, (el as HTMLInputElement).value));
  else if (el.matches('[data-opcion-select]')) cambiar((x) => cambiarOpcion(x, id, (el as HTMLSelectElement).value));
});

form.addEventListener('input', () => {
  const estado = cargar();
  const cliente = { ...estado.cliente };
  for (const k of claves) cliente[k] = campos[k].value;
  // Un aviso ya mostrado se quita en cuanto el dato queda bien.
  const errores = erroresCliente(cliente, publicoActual(), estado.items.length > 0);
  for (const k of claves) if (!errores[k]) marcarError(k);
  guardar({ ...estado, cliente });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const estado = cargar();
  const cliente = { ...estado.cliente };
  for (const k of claves) cliente[k] = campos[k].value; // lo que se ve, aunque no se haya podido guardar
  estado.cliente = cliente;
  const errores = erroresCliente(cliente, publicoActual(), estado.items.length > 0);
  for (const k of claves) marcarError(k, errores[k]);
  const primero = claves.find((k) => errores[k]);
  if (primero) {
    campos[primero].focus();
    return;
  }
  const { url, mensaje, excede } = enlaceCotizacion(datos.whatsapp, estado.items, estado.cliente, datos.urlWeb, publicoActual(), mayorista() ? datos.saludoDistribuidor : undefined);
  largo.hidden = !excede;
  if (excede) $<HTMLTextAreaElement>('textarea', largo).value = mensaje;
  window.open(url, '_blank', 'noopener');
  enlaceWa.href = url;
  enviado.hidden = false;
  firmaEnvio = serializar(estado);
  anunciar(excede ? 'Mensaje demasiado largo: cópielo y péguelo en el chat.' : 'Se abrió WhatsApp. Su lista se conserva.');
});

$('[data-copiar]').addEventListener('click', async () => {
  const area = $<HTMLTextAreaElement>('textarea', largo);
  try {
    await navigator.clipboard.writeText(area.value);
    anunciar('Mensaje copiado');
  } catch {
    area.select();
    anunciar('No se pudo copiar. El mensaje quedó seleccionado: pulse Ctrl+C.');
  }
});

$('[data-vaciar]').addEventListener('click', () => {
  previo = cargar();
  guardar(vacio());
  firmaEnvio = '';
  enviado.hidden = true;
  largo.hidden = true;
  deshacerPanel.hidden = false;
  anunciar('Lista vaciada.');
  $('[data-deshacer]').focus();
});

$('[data-deshacer]').addEventListener('click', () => {
  if (previo) guardar(previo);
  previo = null;
  deshacerPanel.hidden = true;
  anunciar('Lista restaurada.');
  h1.focus();
});

window.addEventListener(EVENTO, render);
window.addEventListener(EVENTO_PUBLICO, () => {
  claves.forEach((k) => marcarError(k));
  firmaEnvio = ' '; // el mensaje cambió: el enlace de respaldo ya no sirve
  render();
});
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE || e.key === null) render();
});

procesarQuery();
plegar(cargar().items.length > 0);
render();
