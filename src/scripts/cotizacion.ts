import {
  EVENTO, CLAVE, agregar, cambiarCantidad, cambiarOpcion, cargar as leerGuardado, crearId, enlaceCotizacion, erroresCliente,
  guardar as guardarEnNavegador, limitar, quitar, vacio, type Cliente, type Estado, type Item, type Tipo,
} from '../lib/carrito.ts';
import { preparar } from '../lib/busqueda.ts';
import { ajustarLista, enlaceLista, leerEnlace, nuevoNumero, paraEnviar, revisar, type Indice, type Motivo, type Revisado } from '../lib/pedido.ts';
import { EVENTO_PUBLICO, fijarPublico, publicoActual } from '../lib/publico.ts';

const datos: { whatsapp: string; saludoDistribuidor?: string; urlWeb: string; indice: Indice } = JSON.parse(document.getElementById('cot-datos')!.textContent!);

const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)!;
const seccion = $('[data-cot-seccion]');
const lleno = $('[data-cot-lleno]');
const sugeridos = $('[data-cot-sugeridos]');
/** Todo el paso 1: las opciones de un toque y los resultados del buscador. */
const elegibles = $('section[aria-labelledby="cot-elija"]');
const abrir = $('[data-cot-abrir]');
const panelForm = $('[data-cot-form]');
const deshacerCaja = $('[data-cot-deshacer]');
const estadoVivo = $('[data-cot-estado]');
const plantilla = $<HTMLTemplateElement>('template[data-cot-fila]');
const form = $<HTMLFormElement>('#cot-formulario');
const aviso = $('[data-cot-aviso]');
const largo = $('[data-cot-largo]');
const enviado = $('[data-cot-enviado]');
const enlaceWa = $<HTMLAnchorElement>('[data-enlace-wa]');
const barra = $('[data-cot-barra]');
const h2Lista = $('#cot-lista');
const campos = {
  nombre: $<HTMLInputElement>('#cot-nombre'),
  telefono: $<HTMLInputElement>('#cot-telefono'),
  correo: $<HTMLInputElement>('#cot-correo'),
  ruc: $<HTMLInputElement>('#cot-ruc'),
  empresa: $<HTMLInputElement>('#cot-empresa'),
  rubro: $<HTMLSelectElement>('#cot-rubro'),
  distrito: $<HTMLInputElement>('#cot-distrito'),
  direccion: $<HTMLInputElement>('#cot-direccion'),
  plazo: $<HTMLSelectElement>('#cot-plazo'),
  comentario: $<HTMLTextAreaElement>('#cot-comentario'),
} satisfies Record<keyof Cliente, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
const masDatos = $<HTMLDetailsElement>('[data-mas-datos]');
const claves = Object.keys(campos) as (keyof Cliente)[];

// Si el navegador no deja guardar, la lista vive en esta página hasta cerrarla.
let memoria: Estado | null = null;
const cargar = (): Estado => memoria ?? leerGuardado();
function guardar(e: Estado) {
  const antes = memoria;
  memoria = e; // la pantalla se pinta dentro de guardar: que ya vea lo nuevo
  if (guardarEnNavegador(e)) memoria = null;
  else if (!antes) $('[data-cot-memoria]').hidden = false;
}

const mayorista = () => publicoActual() === 'distribuidor';
const anunciar = (t: string) => (estadoVivo.textContent = t);
const rotulo = (i: Pick<Item, 'titulo' | 'opcion'>) => (i.opcion ? `${i.titulo} (${i.opcion})` : i.titulo);
const revisados = (items: Item[]) => revisar(items, datos.indice, publicoActual());

function marcarError(k: keyof Cliente, texto = '') {
  const p = document.getElementById(`cot-${k}-error`);
  if (!p) return;
  p.textContent = texto;
  p.hidden = !texto;
  if (texto) campos[k].setAttribute('aria-invalid', 'true');
  else campos[k].removeAttribute('aria-invalid');
}

const pedido = (e: Estado) =>
  enlaceCotizacion(datos.whatsapp, paraEnviar(revisados(e.items)), e.cliente, datos.urlWeb, publicoActual(), mayorista() ? datos.saludoDistribuidor : undefined, e.numero);

// ---- La lista ----

function textoFuera(motivo: Motivo): (string | Node)[] {
  if (motivo === 'retirado') return ['Ya no está en nuestro catálogo: no se enviará. Escríbalo en el comentario si aún lo necesita.'];
  const a = document.createElement('a');
  a.className = 'font-semibold text-marca underline underline-offset-4';
  a.href = motivo === 'final' ? '/distribuidores/' : '/productos/';
  a.textContent = motivo === 'final' ? 'Vea lo que vendemos por mayor' : 'Vea los productos para su local';
  return [motivo === 'final' ? 'No se vende a distribuidores: no se enviará. ' : 'Solo se vende a distribuidores: no se enviará. ', a, '.'];
}

function crearFila({ item, entrada, opciones, fuera }: Revisado): HTMLLIElement {
  const li = plantilla.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
  li.dataset.id = item.id;
  const titulo = $('[data-titulo]', li);
  titulo.textContent = item.titulo;
  if (entrada) titulo.setAttribute('href', entrada.href);
  else titulo.removeAttribute('href');
  const foto = $<HTMLImageElement>('[data-foto]', li);
  if (entrada?.foto) foto.src = `/mini/${item.tipo}-${item.slug}.webp`;
  else foto.remove();
  $('[data-quitar]', li).setAttribute('aria-label', `Quitar ${rotulo(item)}`);

  $('[data-controles]', li).hidden = !!fuera;
  if (fuera) {
    const p = $('[data-fuera]', li);
    p.append(...textoFuera(fuera));
    p.hidden = false;
    return li;
  }

  const select = $<HTMLSelectElement>('[data-opcion-select]', li);
  const texto = $('[data-opcion-texto]', li);
  const elegir = opciones.length > 1 || (opciones.length === 1 && item.opcion !== opciones[0]);
  $('[data-opcion-etiqueta]', li).hidden = !elegir;
  texto.hidden = elegir || !item.opcion;
  texto.textContent = item.opcion;
  if (elegir) {
    for (const o of new Set(['', item.opcion, ...opciones])) select.append(new Option(o || 'Aún no lo sé', o));
    select.value = item.opcion;
  }
  const cant = $<HTMLInputElement>('[data-cantidad]', li);
  cant.value = String(item.cantidad);
  cant.setAttribute('aria-label', `Cantidad de ${rotulo(item)}`);
  $('[data-menos]', li).setAttribute('aria-label', `Restar uno a ${rotulo(item)}`);
  $('[data-menos]', li).setAttribute('aria-disabled', String(item.cantidad <= 1));
  $('[data-mas]', li).setAttribute('aria-label', `Sumar uno a ${rotulo(item)}`);
  $('[data-mas]', li).setAttribute('aria-disabled', String(item.cantidad >= 999));
  return li;
}

const ATRIBUTOS = ['data-menos', 'data-mas', 'data-quitar', 'data-cantidad', 'data-opcion-select'];
const filas = () => [...lleno.querySelectorAll<HTMLLIElement>('li[data-id]')];
const enLista = new Map<string, number>(); // cantidades ya pintadas, para mover solo lo que cambia
let pintado = ''; // lo que ya está en pantalla: escribir en el formulario no rehace la lista

function pintarLista(estado: Estado) {
  const firma = publicoActual() + JSON.stringify(estado.items.map((i) => [i.id, i.cantidad]));
  if (firma === pintado) return;
  pintado = firma;
  const activo = document.activeElement as HTMLElement | null;
  const fila = activo?.closest<HTMLLIElement>('li[data-id]');
  const posicion = fila ? filas().indexOf(fila) : -1;
  const atributo = activo ? ATRIBUTOS.find((a) => activo.matches(`[${a}]`)) : undefined;

  const lista = revisados(estado.items);
  const hay = lista.length > 0;
  $('[data-cot-vacia]').hidden = hay;
  lleno.hidden = !hay;
  for (const tipo of ['producto', 'servicio'] as Tipo[]) {
    const bloque = $(`[data-cot-bloque="${tipo}"]`);
    const suyos = lista.filter((r) => r.item.tipo === tipo);
    bloque.hidden = !suyos.length;
    $('ul', bloque).replaceChildren(...suyos.map(crearFila));
  }
  if (enLista.size || document.body.dataset.cotListo) {
    for (const { item } of lista) {
      const fila = lleno.querySelector<HTMLElement>(`li[data-id="${CSS.escape(item.id)}"]`);
      if (!enLista.has(item.id)) fila?.classList.add('fila-nueva');
      else if (enLista.get(item.id) !== item.cantidad) fila?.querySelector('[data-cantidad]')?.classList.add('cantidad-nueva');
    }
  }
  enLista.clear();
  lista.forEach(({ item }) => enLista.set(item.id, item.cantidad));
  for (const b of elegibles.querySelectorAll<HTMLElement>('[data-sugerido]')) {
    b.setAttribute('aria-pressed', String(estado.items.some((i) => `${i.tipo}:${i.slug}` === b.dataset.sugerido)));
  }
  $('[data-compartir-caja]').hidden = true;
  $('[data-compartir-aviso]').textContent = '';
  if (posicion >= 0 && atributo) filas()[Math.min(posicion, filas().length - 1)]?.querySelector<HTMLElement>(`[${atributo}]`)?.focus();
}

/** Vuelve a dar el latido aunque ya lo tuviera. */
function latir(x: HTMLElement) {
  x.classList.remove('late');
  void x.offsetWidth;
  x.classList.add('late');
}

const NOMBRES: Partial<Record<keyof Cliente, string>> = {
  nombre: 'su nombre', telefono: 'corregir el teléfono', correo: 'corregir el correo', ruc: 'el RUC', empresa: 'la razón social',
  rubro: 'el rubro', distrito: 'la ciudad', comentario: 'elegir algo o escribir su pedido',
};
/** Marca lo que ya está bien y dice qué falta, sin esperar al botón de enviar. */
function pintarAvance(estado: Estado, hay: boolean) {
  const cliente = escrito();
  const errores = erroresCliente(cliente, publicoActual(), hay);
  for (const k of claves) campos[k].toggleAttribute('data-bien', !!cliente[k].trim() && !errores[k]);
  const faltan = claves.filter((k) => errores[k]).map((k) => NOMBRES[k] ?? k);
  const p = $('[data-falta]');
  const texto = faltan.length ? `Falta: ${new Intl.ListFormat('es').format(faltan)}.` : 'Todo listo: ya puede enviarlo.';
  if (p.textContent === texto) return;
  p.textContent = texto;
  p.toggleAttribute('data-listo', !faltan.length);
}

let formVisible = false;
function pintarBarra(estado: Estado) {
  const items = paraEnviar(revisados(estado.items));
  const n = items.length;
  barra.hidden = !n || formVisible;
  // Las últimas cinco fotos: la que ya estaba se conserva, y solo la nueva entra saltando.
  const claves = [...new Set(items.filter((i) => datos.indice[`${i.tipo}:${i.slug}`]?.foto).map((i) => `${i.tipo}-${i.slug}`))].slice(-5);
  const caja = $('[data-barra-fotos]');
  const puestas = new Map([...caja.querySelectorAll('img')].map((f) => [f.dataset.clave, f]));
  if (claves.join() !== [...puestas.keys()].join()) {
    for (const [k, f] of puestas) if (!claves.includes(k!)) f.remove();
    for (const k of claves) {
      if (puestas.has(k)) continue;
      const f = Object.assign(new Image(160, 160), { alt: '', src: `/mini/${k}.webp` });
      f.dataset.clave = k;
      caja.append(f);
    }
  }
  $('[data-barra-texto]').textContent = `${n} en su lista`;
  const cuenta = $('[data-pasos-cuenta]');
  if (cuenta.textContent !== String(n)) for (const x of [cuenta, $('[data-barra-texto]')]) latir(x);
  cuenta.hidden = !n;
  cuenta.textContent = String(n);
  $('[data-portada-texto]').textContent = n ? `Ver mi lista (${n})` : 'Armar mi lista';
  $<HTMLAnchorElement>('[data-portada-ir]').hash = n ? 'cot-lista' : 'cot-elija';
}

let mensajeEnviado = ''; // si el pedido cambia, lo ya preparado para enviar deja de servir

const celda = (etiqueta: string, texto: string) => Object.assign(document.createElement(etiqueta), { textContent: texto });
let hojaPintada = '';
/** La lista de la hoja se arma al cambiar el pedido, no al imprimir: así las fotos llegan a cargar. */
function pintarHoja(items: Item[]) {
  const filas = paraEnviar(revisados(items));
  const firma = JSON.stringify(filas);
  if (firma === hojaPintada) return;
  hojaPintada = firma;
  const portada = document.querySelector<HTMLImageElement>('[data-hoja-foto]');
  if (portada && filas.length && !portada.src) portada.src = portada.dataset.src!;
  const fila = (i: Item) => {
    const tr = document.createElement('tr');
    const foto = document.createElement('td');
    if (datos.indice[`${i.tipo}:${i.slug}`]?.foto) foto.append(Object.assign(new Image(160, 160), { alt: '', src: `/mini/${i.tipo}-${i.slug}.webp` }));
    const nombre = celda('td', i.titulo);
    nombre.className = 'font-semibold';
    tr.append(foto, nombre, celda('td', i.opcion.replace(/^por/, 'Por')), celda('td', String(i.cantidad)));
    return tr;
  };
  const grupo = (titulo: string, tipo: Tipo) => {
    const suyas = filas.filter((i) => i.tipo === tipo);
    if (!suyas.length) return [];
    const tr = document.createElement('tr');
    tr.append(Object.assign(celda('td', titulo), { colSpan: 4, className: 'grupo' }));
    return [tr, ...suyas.map(fila)];
  };
  $('[data-hoja-lista]').replaceChildren(...grupo('Servicios', 'servicio'), ...grupo('Productos', 'producto'));
}

function render() {
  const estado = cargar();
  pintarLista(estado);
  pintarBarra(estado);
  pintarHoja(estado.items);
  const hay = paraEnviar(revisados(estado.items)).length > 0;
  $('[data-comentario-opcional]').hidden = !hay || (mayorista() && estado.cliente.rubro === 'Otro');
  for (const k of claves) if (document.activeElement !== campos[k]) campos[k].value = estado.cliente[k];
  pintarAvance(estado, hay);
  const { mensaje } = pedido(estado);
  $('[data-vista]').textContent = mensaje;
  if (mensajeEnviado && mensaje !== mensajeEnviado) {
    enviado.hidden = largo.hidden = true;
    aviso.textContent = mensajeEnviado = '';
  }
}

const cambiar = (fn: (items: Item[]) => Item[]) => {
  const estado = cargar();
  guardar({ ...estado, items: fn(estado.items) });
};

// ---- Deshacer: devuelve solo lo quitado, sin tocar lo que cambió después ----

let revertir: (() => void) | null = null;
function ofrecerDeshacer(texto: string, volver: () => void) {
  revertir = volver;
  $('[data-deshacer-texto]').textContent = texto;
  deshacerCaja.hidden = false;
  anunciar(texto);
}
const cerrarDeshacer = () => {
  revertir = null;
  deshacerCaja.hidden = true;
};
const reponer = (quitados: Item[], posicion: number) => (items: Item[]) => {
  const faltan = quitados.filter((q) => !items.some((i) => i.id === q.id));
  return [...items.slice(0, posicion), ...faltan, ...items.slice(posicion)];
};

$('[data-deshacer]').addEventListener('click', () => {
  revertir?.();
  cerrarDeshacer();
  anunciar('Lista restaurada.');
  h2Lista.focus();
});

// ---- Elegir ----

function mostrarSugeridos(ver: boolean) {
  sugeridos.hidden = !ver;
  abrir.hidden = ver;
}
abrir.addEventListener('click', () => {
  mostrarSugeridos(true);
  [...sugeridos.querySelectorAll<HTMLElement>('[data-sugerido]')].find((b) => b.offsetHeight > 0)?.focus();
});

/** La foto de lo elegido vuela hasta la barra. */
function volar(foto?: HTMLImageElement | null) {
  if (!foto?.currentSrc || barra.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = foto.getBoundingClientRect();
  const copia = Object.assign(new Image(), { src: foto.currentSrc, alt: '' });
  copia.style.cssText = `position:fixed;z-index:50;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:50%;background:#fff;pointer-events:none`;
  document.body.append(copia);
  const x = $('[data-barra-texto]').getBoundingClientRect().left - a.left - a.width / 2;
  const y = innerHeight - 40 - a.top - a.height / 2;
  copia
    .animate([{ scale: 0.8 }, { translate: `${x * 0.35}px ${y * 0.2 - 40}px`, scale: 0.6, offset: 0.4 }, { translate: `${x}px ${y}px`, scale: 0.12, opacity: 0.4 }], { duration: 700, easing: 'ease-in-out' })
    .finished.finally(() => copia.remove());
}

function elegir(e: Event) {
  const boton = (e.target as Element).closest<HTMLElement>('[data-sugerido]');
  const clave = boton?.dataset.sugerido;
  const entrada = clave && datos.indice[clave];
  if (!entrada) return;
  const [tipo, slug] = clave.split(':') as [Tipo, string];
  const items = cargar().items;
  const suyos = items.filter((i) => i.tipo === tipo && i.slug === slug);
  if (suyos.length) {
    const posicion = items.indexOf(suyos[0]);
    cambiar((x) => x.filter((i) => i.tipo !== tipo || i.slug !== slug));
    ofrecerDeshacer(`Quitado: ${entrada.titulo}.`, () => cambiar(reponer(suyos, posicion)));
    return;
  }
  cerrarDeshacer();
  // Entra sin capacidad: se elige en la lista, o queda «Aún no lo sé» y se conversa por WhatsApp.
  cambiar((x) => agregar(x, { tipo, slug, titulo: entrada.titulo, opcion: '', cantidad: 1 }));
  anunciar(`Agregado: ${entrada.titulo}.`);
  if (vacia.contains(boton)) filas()[0]?.querySelector<HTMLElement>('select, input')?.focus({ preventScroll: true });
  else volar(boton!.querySelector('img'));
}
elegibles.addEventListener('click', elegir);
// Con la lista vacía, lo más pedido se agrega desde ahí mismo.
const vacia = $('[data-cot-vacia]');
vacia.addEventListener('click', elegir);

for (const b of sugeridos.querySelectorAll<HTMLElement>('[data-ver-mas]')) {
  b.addEventListener('click', () => {
    const resto = [...b.parentElement!.querySelectorAll<HTMLElement>('[data-sobra-toque]')];
    resto.forEach((li) => (li.hidden = false));
    b.remove();
    resto[0].querySelector('button')!.focus();
  });
}

// ---- Buscar en todo el catálogo ----

const cajaBuscar = $<HTMLInputElement>('#cot-buscar');
const hallado = $<HTMLTemplateElement>('template[data-cot-hallado]');
const MAX_HALLADOS = 8;
let buscador: ReturnType<typeof preparar> | undefined;
function buscar() {
  buscador ??= preparar(Object.fromEntries(Object.entries(datos.indice).map(([k, v]) => [k, [v.titulo, v.opciones.join(' '), v.href]])));
  const consulta = cajaBuscar.value.trim();
  const publico = publicoActual();
  const ids = consulta.length > 1 ? buscador(consulta).ids.filter((k) => (datos.indice[k].para ?? publico) === publico) : [];
  const items = cargar().items;
  $('[data-busca-lista]').replaceChildren(
    ...ids.slice(0, MAX_HALLADOS).map((k) => {
      const li = hallado.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const boton = $('button', li);
      const foto = $<HTMLImageElement>('img', li);
      boton.dataset.sugerido = k;
      boton.setAttribute('aria-pressed', String(items.some((i) => `${i.tipo}:${i.slug}` === k)));
      $('[data-nombre]', li).textContent = datos.indice[k].titulo;
      if (datos.indice[k].foto) foto.src = `/mini/${k.replace(':', '-')}.webp`;
      else foto.remove();
      return li;
    }),
  );
  $('[data-busca-estado]').textContent =
    consulta.length < 2 ? ''
    : !ids.length ? 'No lo encontramos. Escríbalo en el comentario y le respondemos.'
    : ids.length > MAX_HALLADOS ? `${MAX_HALLADOS} de ${ids.length} resultados. Escriba algo más para acercarse.`
    : `${ids.length} ${ids.length === 1 ? 'resultado' : 'resultados'}.`;
}
cajaBuscar.addEventListener('input', buscar);

// ---- Revisar ----

lleno.addEventListener('click', (e) => {
  const boton = (e.target as Element).closest('button');
  const li = boton?.closest<HTMLLIElement>('li[data-id]');
  if (!boton || !li) return;
  const id = li.dataset.id!;
  const items = cargar().items;
  const item = items.find((i) => i.id === id);
  if (!item) return;
  if (boton.matches('[data-menos]')) cambiar((x) => cambiarCantidad(x, id, item.cantidad - 1));
  else if (boton.matches('[data-mas]')) cambiar((x) => cambiarCantidad(x, id, item.cantidad + 1));
  else if (boton.matches('[data-quitar]')) {
    const enPantalla = filas().indexOf(li);
    const posicion = items.indexOf(item);
    cambiar((x) => quitar(x, id));
    ofrecerDeshacer(`Quitado: ${rotulo(item)}.`, () => cambiar(reponer([item], posicion)));
    (filas()[Math.min(enPantalla, filas().length - 1)]?.querySelector<HTMLElement>('[data-quitar]') ?? h2Lista).focus();
  }
});

lleno.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  const id = el.closest<HTMLLIElement>('li[data-id]')?.dataset.id;
  if (!id) return;
  if (el.matches('[data-cantidad]')) {
    cambiar((x) => cambiarCantidad(x, id, el.value));
    // Si quedó igual, la fila no se rehace: se corrige lo escrito.
    el.value = String(limitar(el.value));
  } else if (el.matches('[data-opcion-select]')) cambiar((x) => cambiarOpcion(x, id, el.value));
});

$('[data-vaciar]').addEventListener('click', () => {
  const { items, cliente, numero } = cargar();
  guardar({ items: [], cliente: { ...cliente, comentario: '' } });
  mostrarSugeridos(true);
  ofrecerDeshacer('Lista vaciada.', () => {
    const ahora = cargar();
    guardar({
      items: reponer(items, 0)(ahora.items),
      cliente: { ...ahora.cliente, comentario: ahora.cliente.comentario || cliente.comentario },
      numero: ahora.numero ?? numero,
    });
  });
  $('[data-deshacer]').focus();
});

/** Copia el texto; en direcciones sin https solo queda la forma antigua, sobre una caja a la vista. */
async function copiar(texto: string, caja: HTMLInputElement | HTMLTextAreaElement): Promise<boolean> {
  if (await (navigator.clipboard?.writeText(texto).then(() => true, () => false) ?? false)) return true;
  caja.focus({ preventScroll: true });
  caja.select();
  return document.execCommand('copy');
}

$('[data-compartir]').addEventListener('click', async () => {
  const { items } = cargar();
  const url = enlaceLista(`${location.origin}/cotizacion/`, items.filter((_, n) => !revisados(items)[n].fuera), publicoActual());
  const texto = $('[data-compartir-aviso]');
  if (matchMedia('(pointer: coarse)').matches && navigator.share) {
    const error = await navigator.share({ title: 'Lista de cotización de Extintores Capelo', url }).then(() => null, (e: Error) => e);
    if (!error || error.name === 'AbortError') return;
  }
  const caja = $<HTMLInputElement>('[data-compartir-enlace]');
  caja.value = url;
  $('[data-compartir-caja]').hidden = false;
  const copiado = await copiar(url, caja);
  texto.textContent = copiado ? 'Enlace copiado. Lleva solo los productos, no sus datos.' : 'El enlace lleva solo los productos, no sus datos.';
  anunciar(texto.textContent);
  $('[data-compartir-caja]').hidden = copiado;
  if (copiado) $('[data-compartir]').focus({ preventScroll: true });
});

// ---- Imprimir o guardar en PDF ----

const conNumero = (): Estado => {
  const estado = cargar();
  if (estado.numero) return estado;
  const nuevo = { ...estado, numero: nuevoNumero() };
  guardar(nuevo);
  return nuevo;
};
const tituloPagina = document.title;
function prepararHoja() {
  const { items, cliente, numero } = conNumero();
  document.title = `Solicitud ${numero} - Extintores Capelo`; // así se llama el PDF
  $('[data-hoja-numero]').textContent = `N.º ${numero}`;
  $('[data-hoja-fecha]').textContent = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
  const filasCliente: [string, string][] = [
    ['Nombre', cliente.nombre],
    ['Teléfono', cliente.telefono],
    ['Correo', cliente.correo],
    [mayorista() ? 'Razón social' : 'Empresa o RUC', cliente.empresa],
    ['RUC', mayorista() ? cliente.ruc : ''],
    [mayorista() ? 'Ciudad' : 'Distrito', cliente.distrito],
    ['Dirección', cliente.direccion],
    ['Lo necesita', cliente.plazo],
    ['Comentario', cliente.comentario],
  ];
  $('[data-hoja-cliente]').replaceChildren(...filasCliente.filter(([, v]) => v.trim()).map(([k, v]) => {
    const dato = document.createElement('div');
    if (k === 'Comentario') dato.className = 'col-span-3';
    const nombre = celda('dt', k);
    nombre.className = 'text-tinta-suave';
    const valor = celda('dd', v.trim());
    valor.className = 'font-semibold break-words';
    dato.append(nombre, valor);
    return dato;
  }));
  $('[data-hoja-datos]').hidden = !filasCliente.some(([, v]) => v.trim());
  pintarHoja(items);
}
addEventListener('beforeprint', prepararHoja);
addEventListener('afterprint', () => (document.title = tituloPagina));
$('[data-imprimir]').addEventListener('click', async () => {
  prepararHoja(); // hay celulares que no avisan antes de imprimir
  const fotos = [...document.querySelectorAll<HTMLImageElement>('[data-hoja] img')];
  // Normalmente ya están; con internet lento se esperan tres segundos como mucho.
  if (fotos.some((f) => !f.complete)) await Promise.race([Promise.allSettled(fotos.map((f) => f.decode())), new Promise((listo) => setTimeout(listo, 3000))]);
  print();
});

// ---- Enviar ----

/** Lo que se ve en el formulario, también si lo rellenó el navegador. */
const escrito = () => Object.fromEntries(claves.map((k) => [k, campos[k].value])) as unknown as Cliente;

form.addEventListener('input', () => {
  const estado = cargar();
  const cliente = escrito();
  // Un aviso ya mostrado se quita en cuanto el dato queda bien.
  const errores = erroresCliente(cliente, publicoActual(), paraEnviar(revisados(estado.items)).length > 0);
  for (const k of claves) if (!errores[k]) marcarError(k);
  guardar({ ...estado, cliente });
});

/** Abre el chat y dice si se pudo: hay navegadores que bloquean la ventana. */
function abrirChat(url: string): boolean {
  const ventana = window.open(url, '_blank');
  if (ventana) ventana.opener = null;
  return !!ventana;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const antes = { ...cargar(), cliente: escrito() };
  guardar(antes);
  const errores = erroresCliente(antes.cliente, publicoActual(), paraEnviar(revisados(antes.items)).length > 0);
  for (const k of claves) marcarError(k, errores[k]);
  const primero = claves.find((k) => errores[k]);
  if (primero) {
    masDatos.open ||= masDatos.contains(campos[primero]);
    campos[primero].focus();
    return;
  }
  const { url, mensaje, excede } = pedido(conNumero());
  mensajeEnviado = mensaje;
  enlaceWa.href = url;
  largo.hidden = !excede;
  enviado.hidden = excede;
  if (excede) {
    // Primero se copia: si el chat se abriera ya, no habría qué pegar.
    $<HTMLTextAreaElement>('textarea', largo).value = mensaje;
    aviso.textContent = 'Falta un paso para enviarla.';
    $('[data-copiar]').focus();
    return;
  }
  aviso.textContent = abrirChat(url)
    ? `Pedido ${cargar().numero}: falta pulsar enviar en WhatsApp. ¿No se abrió?`
    : 'Su navegador no abrió WhatsApp. Ábralo con este enlace:';
});

$('[data-copiar]').addEventListener('click', async () => {
  const area = $<HTMLTextAreaElement>('textarea', largo);
  const copiado = await copiar(area.value, area);
  enviado.hidden = false;
  if (!copiado) aviso.textContent = 'No se pudo copiar solo. El mensaje quedó seleccionado: cópielo y abra WhatsApp con este enlace:';
  else aviso.textContent = abrirChat(enlaceWa.href) ? 'Mensaje copiado: péguelo en el chat. ¿No se abrió?' : 'Mensaje copiado. Abra WhatsApp con este enlace y péguelo:';
});

$('[data-borrar-datos]').addEventListener('click', () => {
  guardar({ ...cargar(), cliente: vacio().cliente });
  claves.forEach((k) => marcarError(k));
  aviso.textContent = 'Datos borrados de este navegador.';
});

// ---- Barra de lo elegido ----

new IntersectionObserver(([x]) => {
  formVisible = x.isIntersecting;
  pintarBarra(cargar());
}, { rootMargin: '0px 0px -25% 0px' }).observe(panelForm);
$('[data-barra-ir]').addEventListener('click', (e) => {
  e.preventDefault();
  // Si ya está viendo la lista, el siguiente paso es enviar.
  const destino = seccion.getBoundingClientRect().top > innerHeight * 0.4 ? seccion : panelForm;
  destino.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  (destino === seccion ? h2Lista : campos.nombre).focus({ preventScroll: true });
});

// ---- Lo que llega por enlace ----

function procesarQuery() {
  if (!location.search) return;
  const q = new URLSearchParams(location.search);
  const tipo = q.get('tipo');
  const slug = q.get('slug') ?? '';
  const clave = `${tipo}:${slug}`;
  const entrada = (tipo === 'producto' || tipo === 'servicio') && Object.hasOwn(datos.indice, clave) ? datos.indice[clave] : undefined;
  if (entrada && (tipo === 'producto' || tipo === 'servicio')) {
    const pedida = q.get('opcion') ?? '';
    // Sin medida en el enlace no se elige por el cliente: queda «Aún no lo sé».
    const opcion = entrada.opciones.includes(pedida) ? pedida : entrada.opciones.length === 1 ? entrada.opciones[0] : '';
    const cantidad = limitar(q.get('cantidad'));
    // Volver a entrar por el mismo enlace no suma otra vez.
    if (!cargar().items.some((i) => i.id === crearId(tipo, slug, opcion))) cambiar((x) => agregar(x, { tipo, slug, titulo: entrada.titulo, opcion, cantidad }));
    anunciar(`En su lista: ${rotulo({ titulo: entrada.titulo, opcion })}.`);
  }
  history.replaceState(null, '', '/cotizacion/');
}

function procesarCompartida() {
  const llega = leerEnlace(location.hash, datos.indice);
  if (!llega) return;
  history.replaceState(null, '', '/cotizacion/');
  const caja = $('[data-cot-compartida]');
  const usar = () => {
    const { items: antes, numero } = cargar();
    caja.hidden = true;
    fijarPublico(llega.publico);
    guardar({ items: llega.items, cliente: cargar().cliente });
    mostrarSugeridos(false);
    if (antes.length) ofrecerDeshacer('Ahora ve la lista compartida.', () => guardar({ ...cargar(), items: antes, numero }));
    else anunciar('Esta es la lista que le compartieron.');
    h2Lista.focus();
  };
  if (!cargar().items.length) return usar();
  $('[data-compartida-texto]').textContent = `Le compartieron una lista de ${llega.items.length} ${llega.items.length === 1 ? 'producto' : 'productos'}, y usted ya tiene la suya.`;
  caja.hidden = false;
  $('[data-usar-compartida]').onclick = usar;
  $('[data-dejar-compartida]').onclick = () => {
    caja.hidden = true;
    h2Lista.focus();
  };
}

/** Cargado o vacío, según quién compra. */
function ajustarAlPublico() {
  const { items } = cargar();
  const ajustados = ajustarLista(items, datos.indice, publicoActual());
  if (JSON.stringify(ajustados) !== JSON.stringify(items)) cambiar(() => ajustados);
}

window.addEventListener(EVENTO, render);
window.addEventListener(EVENTO_PUBLICO, () => {
  claves.forEach((k) => marcarError(k));
  ajustarAlPublico();
  buscar();
  render();
});
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE || e.key === null) render();
});
window.addEventListener('hashchange', procesarCompartida);

$('[data-cot]').hidden = false;
procesarQuery();
procesarCompartida();
ajustarAlPublico();
mostrarSugeridos(!cargar().items.length);
render();
document.body.dataset.cotListo = '1'; // desde aquí, lo que entra a la lista se anima
// Lo ya escrito no queda escondido.
masDatos.open = [campos.correo, campos.plazo, campos.direccion].some((c) => c.value);
