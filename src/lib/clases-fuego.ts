// Astro no permite exportar desde el frontmatter de un componente: la constante vive aquí.
export const CLASES_FUEGO = {
  A: 'Sólidos comunes (madera, papel, tela)',
  B: 'Líquidos y gases inflamables',
  C: 'Equipos eléctricos energizados',
  D: 'Metales combustibles',
  K: 'Aceites y grasas de cocina',
} as const;

export type ClaseFuegoId = keyof typeof CLASES_FUEGO;
