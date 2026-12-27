import { fechaLima } from './horario.ts';

/** Se muestra si no es borrador y su fecha ya llegó en Lima. */
export const publicado = (d: { fecha: Date; borrador?: boolean }, ahora = new Date()) =>
  !d.borrador && d.fecha.toISOString().slice(0, 10) <= fechaLima(ahora);

/** La marca [[pasos]] en su propia línea. Tolera espacios y las barras con que el editor del panel puede escapar los corchetes. */
const MARCA = /^[ \t]*(?:\\?\[){2}[ \t]*pasos[ \t]*(?:\\?\]){2}[ \t]*\r?$/im;
export const tieneMarca = (cuerpo: string) => MARCA.test(cuerpo);

/** Texto antes y después de los pasos con foto. Sin marca, los pasos van al final. */
export function partirCuerpo(cuerpo: string): [antes: string, despues: string] {
  const [antes, ...resto] = cuerpo.split(MARCA);
  return [antes, resto.join('\n')];
}

/** Minutos de lectura, a 200 palabras por minuto. */
export const minutosLectura = (cuerpo: string) => Math.max(1, Math.round(cuerpo.split(/\s+/).filter(Boolean).length / 200));

const ancla = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&[a-z0-9#]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Pone un id a cada h2 y devuelve la lista para el índice. `usados` evita repetir ids entre trozos del mismo artículo. */
export function indexar(html: string, usados = new Set<string>()): { html: string; indice: { id: string; texto: string }[] } {
  const indice: { id: string; texto: string }[] = [];
  const salida = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, dentro: string) => {
    const texto = dentro.replace(/<[^>]+>/g, '').trim();
    const base = ancla(texto) || 'seccion';
    let id = base;
    for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
    usados.add(id);
    indice.push({ id, texto });
    return `<h2 id="${id}">${dentro}</h2>`;
  });
  return { html: salida, indice };
}
