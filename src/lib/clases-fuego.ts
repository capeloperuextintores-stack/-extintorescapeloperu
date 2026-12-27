// Astro no permite exportar desde el frontmatter de un componente: la constante vive aquí.
export const CLASES_FUEGO = {
  A: 'Sólidos comunes (madera, papel, tela)',
  B: 'Líquidos y gases inflamables',
  C: 'Equipos eléctricos energizados',
  D: 'Metales combustibles',
  K: 'Aceites y grasas de cocina',
} as const;

export type ClaseFuegoId = keyof typeof CLASES_FUEGO;

// Forma y color con que se rotulan los extintores (NFPA 10). El borde blanco los separa de fotos y fondos oscuros.
export const simbolos: Record<ClaseFuegoId, { forma: string; color: string; letra?: string; y: number; tamano: number }> = {
  A: { forma: '<path d="M12 2 22.6 21.4H1.4z"/>', color: '#15803d', y: 15.1, tamano: 10.8 },
  B: { forma: '<rect x="1.8" y="1.8" width="20.4" height="20.4" rx="1.6"/>', color: '#d01016', y: 12.4, tamano: 16 },
  C: { forma: '<circle cx="12" cy="12" r="10.8"/>', color: '#0b57d0', y: 12.4, tamano: 15 },
  D: { forma: '<path d="m12 1.4 3.2 7 7.6.8-5.7 5.1 1.6 7.5L12 18l-6.7 3.8 1.6-7.5L1.2 9.2l7.6-.8z"/>', color: '#facc15', letra: '#0b0c3a', y: 12.9, tamano: 10 },
  K: { forma: '<path d="M6.4 2h11.2l5.4 10-5.4 10H6.4L1 12z"/>', color: '#111114', y: 12.4, tamano: 15 },
};

/** El símbolo como texto, para los artículos que se escriben en el panel. Sin `nombre` es decorativo. */
export function svgClase(clase: ClaseFuegoId, tamano: number, nombre?: string): string {
  const s = simbolos[clase];
  const lectura = nombre ? `role="img" aria-label="${nombre}"` : 'aria-hidden="true"';
  return `<svg viewBox="0 0 24 24" width="${tamano}" height="${tamano}" fill="${s.color}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" ${lectura}>${s.forma}<text x="12" y="${s.y}" text-anchor="middle" dominant-baseline="central" font-size="${s.tamano}" font-weight="800" fill="${s.letra ?? '#fff'}" stroke="none">${clase}</text></svg>`;
}
