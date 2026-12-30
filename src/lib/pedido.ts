import { agregar, crearId, limitar, type Item, type Tipo } from './carrito.ts';
import type { EntradaCotizacion } from './catalogo.ts';
import { opcionesDePublico, type Publico } from './publico.ts';

export type Indice = Record<string, EntradaCotizacion>;
export type Motivo = 'retirado' | 'final' | 'distribuidor';
/** `fuera`: por qué no entra en el pedido (ya no está en el catálogo, o solo se vende al otro público). */
export interface Revisado { item: Item; entrada?: EntradaCotizacion; opciones: string[]; fuera?: Motivo }

/** «4 kg · Cargado» pasa a «4 kg · Vacío» (o al revés) si quien compra lleva la otra presentación. */
export function ajustarOpcion(opcion: string, suyas: string[]): string {
  if (!opcion || !suyas.length || suyas.includes(opcion)) return opcion;
  const m = /^(.*?)(Cargado|Vacío)$/.exec(opcion);
  if (!m) return opcion;
  const otra = m[1] + (m[2] === 'Vacío' ? 'Cargado' : 'Vacío');
  return suyas.includes(otra) ? otra : '';
}

/** La lista tal como la puede pedir ese público. Lo que no corresponde se queda a la vista, pero no se envía. */
export function revisar(items: Item[], indice: Indice, publico: Publico): Revisado[] {
  return items.map((item) => {
    const entrada = indice[`${item.tipo}:${item.slug}`];
    if (!entrada) return { item, opciones: [], fuera: 'retirado' };
    return {
      item: { ...item, titulo: entrada.titulo },
      entrada,
      opciones: opcionesDePublico(entrada.opciones, publico),
      fuera: entrada.para && entrada.para !== publico ? entrada.para : undefined,
    };
  });
}

/** Pasa a cargado o vacío lo que corresponda al público; si coinciden dos filas, se suman. */
export function ajustarLista(items: Item[], indice: Indice, publico: Publico): Item[] {
  return items.reduce<Item[]>((lista, i) => {
    const entrada = indice[`${i.tipo}:${i.slug}`];
    const opcion = entrada && (!entrada.para || entrada.para === publico) ? ajustarOpcion(i.opcion, opcionesDePublico(entrada.opciones, publico)) : i.opcion;
    return agregar(lista, { ...i, opcion });
  }, []);
}

/** Lo que se envía; si hay varias medidas y no eligió, el mensaje lo dice. */
export const paraEnviar = (revisados: Revisado[]): Item[] =>
  revisados
    .filter((r) => !r.fuera)
    .map(({ item, opciones }) => (!item.opcion && opciones.length ? { ...item, opcion: 'por definir' } : item));

/** CP-2812-7KX: día, mes y tres signos que no se confunden entre sí. */
export function nuevoNumero(fecha = new Date(), azar = Math.random): string {
  const signos = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const dos = (n: number) => String(n).padStart(2, '0');
  const cola = Array.from({ length: 3 }, () => signos[Math.floor(azar() * signos.length)]).join('');
  return `CP-${dos(fecha.getDate())}${dos(fecha.getMonth() + 1)}-${cola}`;
}

/** Enlace para compartir la lista: solo productos y cantidades, nunca los datos de la persona. */
export function enlaceLista(base: string, items: Item[], publico: Publico): string {
  const q = new URLSearchParams({ para: publico });
  for (const i of items) q.append('i', `${i.tipo}:${i.slug}:${i.cantidad}:${i.opcion}`);
  return `${base}#lista&${q}`;
}

/** Lee ese enlace; de fuera solo se acepta lo que existe en el catálogo. */
export function leerEnlace(hash: string, indice: Indice): { items: Item[]; publico: Publico } | null {
  if (!hash.startsWith('#lista&')) return null;
  const q = new URLSearchParams(hash.slice(7));
  let items: Item[] = [];
  for (const texto of q.getAll('i').slice(0, 200)) {
    const [tipo, slug, cantidad, ...resto] = texto.split(':');
    const clave = `${tipo}:${slug}`;
    if (!Object.hasOwn(indice, clave)) continue;
    const entrada = indice[clave];
    const pedida = resto.join(':');
    const armada = !!entrada.detalles && pedida.split(' · ').every((x) => entrada.detalles!.includes(x));
    const opcion = armada || entrada.opciones.includes(pedida) ? pedida : '';
    if (items.some((i) => i.id === crearId(tipo as Tipo, slug, opcion))) continue;
    items = agregar(items, { tipo: tipo as Tipo, slug, titulo: entrada.titulo, opcion, cantidad: limitar(cantidad) });
  }
  return items.length ? { items, publico: q.get('para') === 'distribuidor' ? 'distribuidor' : 'final' } : null;
}
