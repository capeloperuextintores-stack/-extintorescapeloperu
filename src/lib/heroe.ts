/** Mensaje de WhatsApp al elegir una opción en la portada: saludo, tema y opción. */
export function mensajeOpcion(saludo: string, tema: string, opcion: string): string {
  return `${saludo} ${tema}: ${opcion.charAt(0).toLocaleLowerCase('es')}${opcion.slice(1)}`;
}

/** El panel de fichas sale solo si hay al menos dos opciones y todas tienen foto. */
export function conFichas(opciones: { imagen?: string }[]): boolean {
  return opciones.length >= 2 && opciones.every((o) => o.imagen);
}

/** Texto accesible de los sellos: "Clases de fuego A, B y C". */
export function textoClases(clases: string[]): string {
  if (clases.length < 2) return clases.length ? `Clase de fuego ${clases[0]}` : '';
  return `Clases de fuego ${clases.slice(0, -1).join(', ')} y ${clases.at(-1)}`;
}

/** Sentido de un deslizamiento con el dedo: 1 siguiente, -1 anterior, 0 ninguno (corto o vertical). */
export function direccionDeslizo(dx: number, dy: number, umbral = 48): -1 | 0 | 1 {
  if (Math.abs(dx) < umbral || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}
