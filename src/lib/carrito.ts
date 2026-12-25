import type { Publico } from './publico.ts';

export type Tipo = 'producto' | 'servicio';
export interface Item { id: string; tipo: Tipo; slug: string; titulo: string; opcion: string; cantidad: number }
export interface Cliente { nombre: string; empresa: string; distrito: string; comentario: string }
export interface Estado { items: Item[]; cliente: Cliente }

export const CLAVE = 'capelo-cotizacion-v1';
export const EVENTO = 'cotizacion:cambio';
export const MIN = 1;
export const MAX = 999;
export const LIMITE_URL = 4000;
export const SALUDO_CORTO = 'Hola, Extintores Capelo. Les envío mi lista de cotización.';

const MAX_CLIENTE: Record<keyof Cliente, number> = { nombre: 80, empresa: 120, distrito: 60, comentario: 500 };

export const crearId = (tipo: Tipo, slug: string, opcion: string) => `${tipo}:${slug}:${opcion}`;

export function limitar(n: unknown): number {
  const v = Math.trunc(Number(n));
  return Number.isFinite(v) ? Math.min(MAX, Math.max(MIN, v)) : MIN;
}

export function agregar(items: Item[], nuevo: Omit<Item, 'id'>): Item[] {
  const id = crearId(nuevo.tipo, nuevo.slug, nuevo.opcion);
  const cantidad = limitar(nuevo.cantidad);
  if (!items.some((i) => i.id === id)) return [...items, { ...nuevo, id, cantidad }];
  return items.map((i) => (i.id === id ? { ...i, cantidad: limitar(i.cantidad + cantidad) } : i));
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

const vacio = (): Estado => ({ items: [], cliente: { nombre: '', empresa: '', distrito: '', comentario: '' } });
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

export function leer(textoJson: string | null): Estado {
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
    for (const k of Object.keys(cliente) as (keyof Cliente)[]) cliente[k] = texto(c[k]).slice(0, MAX_CLIENTE[k]);
    return { items, cliente };
  } catch {
    return vacio();
  }
}

export const serializar = (e: Estado): string => JSON.stringify({ items: e.items, cliente: e.cliente });

const linea = (s: string) => s.replace(/\s+/g, ' ').trim();

export function construirMensaje(items: Item[], cliente: Cliente, urlWeb: string, publico?: Publico): string {
  const bloque = (titulo: string, tipo: Tipo) => {
    const filas = items
      .filter((i) => i.tipo === tipo)
      .map((i) => `- ${i.cantidad} × ${linea(i.titulo)}${linea(i.opcion) ? ` (${linea(i.opcion)})` : ''}`);
    return filas.length ? [`${titulo}\n${filas.join('\n')}`] : [];
  };
  const campos = [
    ['Compra como', publico ? { final: 'Cliente final', distribuidor: 'Distribuidor' }[publico] : ''],
    ['Nombre', linea(cliente.nombre)],
    ['Empresa/RUC', linea(cliente.empresa)],
    ['Distrito', linea(cliente.distrito)],
    ['Comentario', cliente.comentario.trim()],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  return [
    'Hola, Extintores Capelo. Quisiera una cotización:',
    ...bloque('PRODUCTOS', 'producto'),
    ...bloque('SERVICIOS', 'servicio'),
    ...(campos.length ? [campos.join('\n')] : []),
    `Enviado desde la web: ${urlWeb}`,
  ].join('\n\n');
}

export function enlaceCotizacion(numero: string, items: Item[], cliente: Cliente, urlWeb: string, publico?: Publico) {
  const base = `https://wa.me/${numero}?text=`;
  const mensaje = construirMensaje(items, cliente, urlWeb, publico);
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
    localStorage.setItem(CLAVE, serializar(e));
  } catch {
    guardado = false; // la lista sigue en pantalla pero no persiste
  }
  window.dispatchEvent(new CustomEvent(EVENTO));
  return guardado;
}
