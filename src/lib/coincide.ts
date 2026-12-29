/** Buscar productos por palabras sueltas: Productos, sus categorías y Distribuidores. */

/** Sin tildes, mayúsculas ni espacios raros. */
export const llano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f\u2060]/g, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase();

/** Lo escrito, en palabras. «valvulas» también encuentra «válvula». */
export const palabrasDe = (consulta: string) =>
  llano(consulta)
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((p) => (p.length > 4 ? p.replace(/e?s$/, '') : p));

/** `texto` ya viene llano. Un número se busca entero: «6» no trae «16». */
export const coincide = (texto: string, palabras: string[]) =>
  palabras.every((p) => (/^\d+$/.test(p) ? new RegExp(`(^|\\D)${p}(\\D|$)`).test(texto) : texto.includes(p)));
