// Botones flotantes en móvil y tablet: se apartan al bajar y vuelven al subir o al final.
export function mostrarFlotante(y: number, anterior: number, max: number, visible: boolean): boolean {
  if (max - y <= 96 || y <= 0) return true;
  if (y === anterior) return visible;
  return y < anterior;
}
