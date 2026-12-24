import type { Columna, MegaMenu } from './navegacion.ts';

// Tipos estructurales: así este módulo no depende de astro:content.
interface Entrada {
  id: string;
  data: { titulo: string; titulo_corto?: string; orden?: number; en_menu?: boolean };
}
interface Producto extends Entrada {
  data: Entrada['data'] & { categoria: { id: string } };
}
interface Servicio extends Entrada {
  data: Entrada['data'] & { grupo: string };
}
export interface Fila {
  grupo?: string;
  nombre: string;
  valor: string;
}

export const GRUPOS_SERVICIO = ['Mantenimiento', 'Capacitaciones', 'Instalaciones'];

export function ordenar<T extends Entrada>(entradas: T[]): T[] {
  return [...entradas].sort(
    (a, b) =>
      (a.data.orden ?? Infinity) - (b.data.orden ?? Infinity) ||
      a.data.titulo.localeCompare(b.data.titulo, 'es'),
  );
}

export function agruparPorCategoria<C extends Entrada, P extends Producto>(
  categorias: C[],
  productos: P[],
): Map<string, P[]> {
  const mapa = new Map<string, P[]>(ordenar(categorias).map((c) => [c.id, []]));
  for (const p of ordenar(productos)) {
    const lista = mapa.get(p.data.categoria.id);
    if (!lista) {
      throw new Error(`Producto "${p.id}" apunta a la categoría "${p.data.categoria.id}", que no existe`);
    }
    lista.push(p);
  }
  return mapa;
}

/** Destacados primero y luego el resto, cada bloque en su orden, hasta `n`. */
export function productosPortada<P extends Entrada & { data: { destacado?: boolean } }>(productos: P[], n = 12): P[] {
  return ordenar(productos)
    .sort((a, b) => Number(!!b.data.destacado) - Number(!!a.data.destacado))
    .slice(0, n);
}

export function megaMenuProductos(categorias: Entrada[], productos: Producto[]): MegaMenu {
  const grupos = agruparPorCategoria(categorias, productos);
  const columnas: Columna[] = ordenar(categorias).map((c) => ({
    titulo: c.data.titulo,
    href: `/productos/${c.id}/`,
    enlaces: grupos
      .get(c.id)!
      .filter((p) => p.data.en_menu)
      .slice(0, 8) // el título de la columna enlaza a la categoría, donde están todos
      .map((p) => ({ texto: p.data.titulo_corto ?? p.data.titulo, href: `/productos/${c.id}/${p.id}/` })),
  }));
  return { columnas, verTodos: { texto: 'Ver todos los productos', href: '/productos/' } };
}

export function megaMenuServicios(servicios: Servicio[]): MegaMenu {
  const columnas = GRUPOS_SERVICIO.map((g) => ({
    titulo: g,
    enlaces: ordenar(servicios)
      .filter((s) => s.data.grupo === g && s.data.en_menu)
      .map((s) => ({ texto: s.data.titulo_corto ?? s.data.titulo, href: `/servicios/${s.id}/` })),
  })).filter((c) => c.enlaces.length > 0);
  return { columnas, verTodos: { texto: 'Ver todos los servicios', href: '/servicios/' } };
}

/** Productos comparten categoría; servicios, grupo. Primero los que comparten clave, sin el actual. */
export function relacionados<T extends Entrada & { data: { grupo?: string; categoria?: { id: string } } }>(
  actual: T,
  todos: T[],
  n = 3,
): T[] {
  const clave = (e: T) => e.data.grupo ?? e.data.categoria?.id;
  const otros = ordenar(todos).filter((e) => e.id !== actual.id);
  const iguales = otros.filter((e) => clave(e) === clave(actual));
  return [...iguales, ...otros.filter((e) => !iguales.includes(e))].slice(0, n);
}

export interface EntradaCotizacion { titulo: string; href: string; opciones: string[] }

/** Cruza capacidades y presentaciones ("4 kg · Vacío"); si falta una lista, queda la otra. */
export function opcionesProducto(capacidades: string[] = [], presentaciones: string[] = []): string[] {
  if (!presentaciones.length) return capacidades;
  if (!capacidades.length) return presentaciones;
  return capacidades.flatMap((c) => presentaciones.map((p) => `${c} · ${p}`));
}

/** Índice para /cotizacion/: claves `producto:<id>` y `servicio:<id>`. */
export function indiceCotizacion(
  productos: (Producto & { data: { capacidades?: string[]; presentaciones?: string[] } })[],
  servicios: (Servicio & { data: { opciones?: string[] } })[],
): Record<string, EntradaCotizacion> {
  const indice: Record<string, EntradaCotizacion> = {};
  for (const p of productos) {
    indice[`producto:${p.id}`] = {
      titulo: p.data.titulo,
      href: `/productos/${p.data.categoria.id}/${p.id}/`,
      opciones: opcionesProducto(p.data.capacidades, p.data.presentaciones),
    };
  }
  for (const s of servicios) {
    indice[`servicio:${s.id}`] = { titulo: s.data.titulo, href: `/servicios/${s.id}/`, opciones: s.data.opciones ?? [] };
  }
  return indice;
}

export function agruparEspecificaciones(filas: Fila[]): { grupo?: string; filas: Fila[] }[] {
  const sin = filas.filter((f) => !f.grupo);
  const grupos = new Map<string, Fila[]>();
  for (const f of filas) if (f.grupo) grupos.set(f.grupo, [...(grupos.get(f.grupo) ?? []), f]);
  return [...(sin.length ? [{ filas: sin }] : []), ...[...grupos].map(([grupo, filas]) => ({ grupo, filas }))];
}
