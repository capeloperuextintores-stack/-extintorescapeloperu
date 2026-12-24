import { agregar, crearId, type Item } from './carrito.ts';

export interface Sugerido { slug: string; titulo: string; opcion: string }

/** Suma los sugeridos que aún no están: repetir el clic no infla cantidades. */
export function agregarSugeridos(items: Item[], sugeridos: Sugerido[]): Item[] {
  return sugeridos.reduce(
    (lista, s) =>
      lista.some((i) => i.id === crearId('producto', s.slug, s.opcion))
        ? lista
        : agregar(lista, { tipo: 'producto', ...s, cantidad: 1 }),
    items,
  );
}
