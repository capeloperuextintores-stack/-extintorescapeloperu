/** Mensaje de WhatsApp al elegir una opción en la portada: saludo, tema y opción. */
export function mensajeOpcion(saludo: string, tema: string, opcion: string): string {
  return `${saludo} ${tema}: ${opcion.charAt(0).toLocaleLowerCase('es')}${opcion.slice(1)}`;
}

/** Sentido de un deslizamiento con el dedo: 1 siguiente, -1 anterior, 0 ninguno (corto o vertical). */
export function direccionDeslizo(dx: number, dy: number, umbral = 48): -1 | 0 | 1 {
  if (Math.abs(dx) < umbral || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}
