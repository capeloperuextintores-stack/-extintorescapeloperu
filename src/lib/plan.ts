// Plan de protección: sugiere clases de fuego y productos, nunca cantidades.
// Las reglas vienen del CMS (`plan_riesgos`); aquí solo se combinan.

export interface Regla {
  id: string;
  clase: string;
  productos: string[]; // slugs de src/content/productos
}

export const AVISO_PLAN = 'Sugerencia orientativa: la cantidad se define en la visita técnica.';

const USO_GENERAL = { clases: ['A', 'B', 'C'], productos: ['pqs-abc', 'pqs-abc-ul'] };

export function recomendar(riesgosElegidos: string[], reglas: Regla[], catalogo: string[]) {
  const elegidas = reglas.filter((r) => riesgosElegidos.includes(r.id));
  const usoGeneral = elegidas.length === 0;
  // Clase D (metales): no se sugiere producto, se deriva a un técnico.
  const slugs = usoGeneral ? USO_GENERAL.productos : elegidas.filter((r) => r.clase !== 'D').flatMap((r) => r.productos);
  const clases = usoGeneral ? USO_GENERAL.clases : elegidas.map((r) => r.clase);

  return {
    usoGeneral,
    clases: [...new Set(clases)],
    productos: [...new Set(slugs)].filter((s) => catalogo.includes(s)),
    consultarTecnico: clases.includes('D'),
    aviso: AVISO_PLAN,
  };
}
