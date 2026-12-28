// Guía del inicio: un extintor por zona. Cada zona suma el suyo; nunca se calculan cantidades.
// Pesos, productos y textos vienen del CMS; aquí solo se eligen.

export type Papel = 'general' | 'electrico' | 'cocina';
/** `electrico` vacío: en ese lugar el de uso general también cubre lo eléctrico (hogar). */
export interface Pesos { lugar: string; desde: number; general: string; electrico?: string }
export interface Sugerencia { papel: Papel; peso: string }

/** Fila del lugar con el `desde` más alto que no pasa del área. */
export function pesosPara(tabla: Pesos[], lugar: string, area: number): Pesos | undefined {
  return tabla.filter((k) => k.lugar === lugar && k.desde <= area).sort((a, b) => b.desde - a.desde)[0];
}

export function recomendar(clases: string[], pesos: Pick<Pesos, 'general' | 'electrico'>, pesoCocina: string): Sugerencia[] {
  // El ambiente siempre lleva el suyo: en todo local hay algo que arde.
  const lista: Sugerencia[] = [{ papel: 'general', peso: pesos.general }];
  // Junto a tableros y equipos, CO2: el polvo deja residuo.
  if (clases.includes('C') && pesos.electrico) lista.push({ papel: 'electrico', peso: pesos.electrico });
  // El polvo ABC no reemplaza al clase K en aceites.
  if (clases.includes('K')) lista.push({ papel: 'cocina', peso: pesoCocina });
  return lista;
}
