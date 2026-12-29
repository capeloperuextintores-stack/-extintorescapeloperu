import type { Publico } from './publico.ts';

export type Tipo = 'producto' | 'servicio';
export interface Item { id: string; tipo: Tipo; slug: string; titulo: string; opcion: string; cantidad: number }
/** `ruc` y `rubro` solo se piden al distribuidor; para él, `empresa` es la razón social. */
export interface Cliente { nombre: string; telefono: string; correo: string; ruc: string; empresa: string; rubro: string; distrito: string; direccion: string; plazo: string; comentario: string }
/** `numero`: el del pedido, desde que se envía o imprime hasta que se vacía la lista. */
export interface Estado { items: Item[]; cliente: Cliente; numero?: string }

export const CLAVE = 'capelo-cotizacion-v1';
export const EVENTO = 'cotizacion:cambio';
/** La persona acaba de agregar algo: abre la barra lateral (src/scripts/panel-cotizacion.ts). */
export const EVENTO_AGREGADO = 'cotizacion:agregado';
export const avisarAgregado = (id: string) => window.dispatchEvent(new CustomEvent(EVENTO_AGREGADO, { detail: id }));
export const MIN = 1;
export const MAX = 999;
export const LIMITE_URL = 4000;
export const SALUDO_CORTO = 'Hola, Extintores Capelo. Les envío mi lista de cotización.';

const MAX_CLIENTE: Record<keyof Cliente, number> = { nombre: 80, telefono: 25, correo: 100, ruc: 20, empresa: 120, rubro: 60, distrito: 60, direccion: 150, plazo: 40, comentario: 500 };
/** Los datos de la persona se olvidan 30 días después del último cambio; la lista se queda. */
const DIAS_DATOS = 30;

export const crearId = (tipo: Tipo, slug: string, opcion: string) => `${tipo}:${slug}:${opcion}`;

export function limitar(n: unknown): number {
  const v = Math.trunc(Number(n));
  return Number.isFinite(v) ? Math.min(MAX, Math.max(MIN, v)) : MIN;
}

export function agregar(items: Item[], nuevo: Omit<Item, 'id'>): Item[] {
  const id = crearId(nuevo.tipo, nuevo.slug, nuevo.opcion);
  const cantidad = limitar(nuevo.cantidad);
  if (!items.some((i) => i.id === id)) return [...items, { ...nuevo, id, cantidad }];
  // Un servicio pedido dos veces es el mismo servicio, no el doble.
  const total = (antes: number) => (nuevo.tipo === 'servicio' ? Math.max(antes, cantidad) : limitar(antes + cantidad));
  return items.map((i) => (i.id === id ? { ...i, cantidad: total(i.cantidad) } : i));
}

export const quitar = (items: Item[], id: string): Item[] => items.filter((i) => i.id !== id);

export const cambiarCantidad = (items: Item[], id: string, n: unknown): Item[] =>
  items.map((i) => (i.id === id ? { ...i, cantidad: limitar(n) } : i));

export function cambiarOpcion(items: Item[], id: string, opcion: string): Item[] {
  const actual = items.find((i) => i.id === id);
  if (!actual) return [...items];
  const nuevoId = crearId(actual.tipo, actual.slug, opcion);
  if (nuevoId === id) return [...items];
  const destino = items.find((i) => i.id === nuevoId);
  if (destino) {
    return items
      .filter((i) => i.id !== id)
      .map((i) => (i.id === nuevoId ? { ...i, cantidad: limitar(i.cantidad + actual.cantidad) } : i));
  }
  return items.map((i) => (i.id === id ? { ...i, id: nuevoId, opcion } : i));
}

export const vacio = (): Estado => ({ items: [], cliente: { nombre: '', telefono: '', correo: '', ruc: '', empresa: '', rubro: '', distrito: '', direccion: '', plazo: '', comentario: '' } });
const texto = (v: unknown) => (typeof v === 'string' ? v : '');

function itemValido(x: unknown): Item | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const { tipo, slug, titulo, opcion } = o;
  if (tipo !== 'producto' && tipo !== 'servicio') return null;
  if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) return null;
  if (typeof titulo !== 'string' || titulo.length < 1 || titulo.length > 200) return null;
  const op = opcion === undefined ? '' : opcion;
  if (typeof op !== 'string' || op.length > 100) return null;
  return { id: crearId(tipo, slug, op), tipo, slug, titulo, opcion: op, cantidad: limitar(o.cantidad) };
}

export function leer(textoJson: string | null, ahora = Date.now()): Estado {
  try {
    const o = JSON.parse(textoJson ?? '');
    if (!o || typeof o !== 'object' || Array.isArray(o)) return vacio();
    let items: Item[] = [];
    for (const x of Array.isArray(o.items) ? o.items : []) {
      const it = itemValido(x);
      if (it) items = agregar(items, it);
    }
    const c = (o.cliente && typeof o.cliente === 'object' ? o.cliente : {}) as Record<string, unknown>;
    const cliente = vacio().cliente;
    const vencido = typeof o.guardado === 'number' && ahora - o.guardado > DIAS_DATOS * 864e5;
    if (!vencido) for (const k of Object.keys(cliente) as (keyof Cliente)[]) cliente[k] = texto(c[k]).slice(0, MAX_CLIENTE[k]);
    const numero = /^CP-\d{4}-[2-9A-Z]{3}$/.test(texto(o.numero)) ? { numero: o.numero as string } : {};
    return { items, cliente, ...numero };
  } catch {
    return vacio();
  }
}

export const serializar = (e: Estado): string => JSON.stringify({ items: e.items, cliente: e.cliente, numero: e.numero });

const linea = (s: string) => s.replace(/\s+/g, ' ').trim();

export const RUBROS = ['Venta o recarga de extintores', 'Seguridad industrial', 'Ferretería', 'Otro'];
export const PLAZOS = ['Esta semana', 'Este mes', 'Solo consulto precios'];

const soloDigitos = (s: string) => s.replace(/[\s.-]/g, '');

/** RUC peruano: 11 dígitos, prefijo conocido y dígito de control (módulo 11). No dice si está activo: eso se ve en SUNAT. */
export function rucValido(ruc: string): boolean {
  const r = soloDigitos(ruc);
  if (!/^(10|15|16|17|20)\d{9}$/.test(r)) return false;
  const suma = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((t, peso, i) => t + peso * Number(r[i]), 0);
  return (11 - (suma % 11)) % 10 === Number(r[10]);
}

/** Qué falta para enviar. Al distribuidor se le piden los datos con que se confirma que es del rubro. */
export function erroresCliente(c: Cliente, publico: Publico, hayItems: boolean): Partial<Record<keyof Cliente, string>> {
  const e: Partial<Record<keyof Cliente, string>> = {};
  if (!c.nombre.trim()) e.nombre = 'Escriba su nombre para que sepamos a quién responder.';
  // Son opcionales: solo se revisan si los escribió.
  if (c.telefono.trim() && !/^(\+?51)?\d{7,9}$/.test(c.telefono.replace(/[\s().-]/g, ''))) e.telefono = 'Revise el teléfono: 9 dígitos si es celular.';
  if (c.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.correo.trim())) e.correo = 'Revise el correo. Por ejemplo: nombre@empresa.com';
  if (publico !== 'distribuidor') {
    if (!hayItems && !c.comentario.trim()) e.comentario = 'Elija lo que necesita en la lista o escríbalo aquí.';
    return e;
  }
  if (!c.ruc.trim()) e.ruc = 'Escriba el RUC de su empresa o negocio.';
  else if (!rucValido(c.ruc)) e.ruc = 'Ese RUC no es válido. Revise los 11 dígitos.';
  if (!c.empresa.trim()) e.empresa = 'Escriba la razón social, como figura en SUNAT.';
  if (!RUBROS.includes(c.rubro)) e.rubro = 'Elija el rubro de su empresa.';
  if (!c.distrito.trim()) e.distrito = 'Escriba su ciudad o distrito.';
  if (!c.comentario.trim()) {
    if (!hayItems) e.comentario = 'Díganos qué modelos, capacidades y cantidades necesita.';
    else if (c.rubro === 'Otro') e.comentario = 'Cuéntenos a qué se dedica su empresa.';
  }
  return e;
}

const SALUDO = 'Hola, Extintores Capelo. Quisiera una cotización:';

export function construirMensaje(items: Item[], cliente: Cliente, urlWeb: string, publico?: Publico, saludo = SALUDO, numero = ''): string {
  const mayorista = publico === 'distribuidor';
  const bloque = (titulo: string, tipo: Tipo) => {
    const filas = items
      .filter((i) => i.tipo === tipo)
      .map((i) => `- ${i.cantidad} × ${linea(i.titulo)}${linea(i.opcion) ? ` (${linea(i.opcion)})` : ''}`);
    return filas.length ? [`${titulo}\n${filas.join('\n')}`] : [];
  };
  const campos = [
    ['Pedido', numero],
    ['Compra como', publico ? { final: 'Cliente final', distribuidor: 'Distribuidor' }[publico] : ''],
    ['Nombre', linea(cliente.nombre)],
    ['Teléfono', linea(cliente.telefono)],
    ['Correo', linea(cliente.correo)],
    [mayorista ? 'Razón social' : 'Empresa/RUC', linea(cliente.empresa)],
    ['RUC', mayorista ? soloDigitos(cliente.ruc) : ''],
    ['Rubro', mayorista ? linea(cliente.rubro) : ''],
    [mayorista ? 'Ciudad' : 'Distrito', linea(cliente.distrito)],
    ['Dirección', linea(cliente.direccion)],
    ['Lo necesita', linea(cliente.plazo)],
    ['Comentario', cliente.comentario.trim()],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  return [
    saludo.trim(),
    ...bloque('PRODUCTOS', 'producto'),
    ...bloque('SERVICIOS', 'servicio'),
    ...(campos.length ? [campos.join('\n')] : []),
    `Enviado desde la web: ${urlWeb}`,
  ].join('\n\n');
}

export function enlaceCotizacion(numero: string, items: Item[], cliente: Cliente, urlWeb: string, publico?: Publico, saludo?: string, pedido?: string) {
  const base = `https://wa.me/${numero}?text=`;
  const mensaje = construirMensaje(items, cliente, urlWeb, publico, saludo, pedido);
  const completa = base + encodeURIComponent(mensaje);
  const excede = completa.length > LIMITE_URL;
  // Si excede, la URL lleva solo el saludo corto; el mensaje completo se copia aparte.
  return { url: excede ? base + encodeURIComponent(SALUDO_CORTO) : completa, mensaje, excede };
}

export function cargar(): Estado {
  try {
    return leer(localStorage.getItem(CLAVE));
  } catch {
    return vacio();
  }
}

/** Devuelve false si no se pudo guardar (almacenamiento bloqueado o lleno). */
export function guardar(e: Estado): boolean {
  let guardado = true;
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...e, guardado: Date.now() }));
  } catch {
    guardado = false; // la lista sigue en pantalla pero no persiste
  }
  window.dispatchEvent(new CustomEvent(EVENTO));
  return guardado;
}
