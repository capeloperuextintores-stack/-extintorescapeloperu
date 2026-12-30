import type { CollectionEntry } from 'astro:content';
import { CLASES_FUEGO } from './clases-fuego.ts';
import { llano } from './coincide.ts';

const agente = (a?: string) => (a === 'CO2' ? 'co2 gas carbónico' : a === 'PQS' ? 'pqs polvo químico seco' : a);

/** Lo que lee el buscador de un producto y sus modelos: nombres, agente, medidas y clases de fuego. */
export const loBuscado = (productos: CollectionEntry<'productos'>[]): string => {
  const partes = productos.flatMap(({ data: d }) => [d.titulo, d.titulo_tarjeta, d.titulo_distribuidor, agente(d.agente), d.tipo, d.origen, d.certificacion, ...(d.capacidades ?? []), ...(d.clases_fuego ?? []).map((c) => `clase ${c} ${CLASES_FUEGO[c]}`)]);
  return [...new Set(partes.filter((t) => t && t !== 'No aplica').map((t) => llano(t!)))].join(' | ');
};
