import { fechaLima } from './horario.ts';

/** Se muestra si no es borrador y su fecha ya llegó en Lima. */
export const publicado = (d: { fecha: Date; borrador?: boolean }, ahora = new Date()) =>
  !d.borrador && d.fecha.toISOString().slice(0, 10) <= fechaLima(ahora);

export type Marca = 'pasos' | 'lista' | 'cotizar' | 'preguntas';
/** [[pasos]], [[lista]], [[cotizar]] o [[preguntas]] en su propia línea. Tolera espacios y las barras con que el editor del panel puede escapar los corchetes. */
const MARCA = /^[ \t]*(?:\\?\[){2}[ \t]*(pasos|lista|cotizar|preguntas)[ \t]*(?:\\?\]){2}[ \t]*\r?$/im;
/** El cuerpo en trozos, en orden: los pares son texto y los impares, la marca que va entre ellos. */
const trozos = (cuerpo: string) => cuerpo.split(new RegExp(MARCA.source, 'gim'));
export const tieneMarca = (cuerpo: string, marca: Marca) => trozos(cuerpo).some((t, i) => i % 2 === 1 && t.toLowerCase() === marca);

/** `object-position` según dónde está lo importante de la foto. */
const FOCO: Record<string, string> = { Izquierda: '12% 50%', Derecha: '88% 50%', Arriba: '50% 8%', 'Arriba a la izquierda': '12% 8%', 'Arriba a la derecha': '88% 8%' };
export const estiloFoco = (foco?: string) => (foco && FOCO[foco] ? `object-position:${FOCO[foco]}` : undefined);

/** Texto y bloques en el orden en que se leen. Un bloque sin marca va al final; una marca repetida solo cuenta la primera vez. */
export function partirCuerpo(cuerpo: string, bloques: Marca[]): ({ texto: string } | { bloque: Marca })[] {
  const faltan = new Set(bloques);
  const partes = trozos(cuerpo).flatMap((t, i): ({ texto: string } | { bloque: Marca })[] => {
    if (i % 2 === 0) return t.trim() ? [{ texto: t }] : [];
    const bloque = t.toLowerCase() as Marca;
    return faltan.delete(bloque) ? [{ bloque }] : [];
  });
  return [...partes, ...[...faltan].map((bloque) => ({ bloque }))];
}

/** Pone las marcas que el autor no escribió: el botón de cotizar, a la mitad de la guía; las preguntas, antes de las fuentes. Siempre delante de un subtítulo. */
export function conMarcas(cuerpo: string): string {
  const [guia, ...fuentes] = cuerpo.split(/^(?=## Fuentes\b)/m);
  const secciones = guia.split(/^(?=## )/m);
  if (!tieneMarca(cuerpo, 'cotizar') && secciones.length > 2) secciones.splice(Math.ceil(secciones.length / 2), 0, '\n[[cotizar]]\n\n');
  const preguntas = tieneMarca(cuerpo, 'preguntas') ? '' : '\n\n[[preguntas]]\n\n';
  return secciones.join('') + preguntas + fuentes.join('');
}

/** Minutos de lectura, a 200 palabras por minuto. */
export const minutosLectura = (cuerpo: string) => Math.max(1, Math.round(cuerpo.split(/\s+/).filter(Boolean).length / 200));

/** «Cómo elegir» → «como-elegir»: ids de los subtítulos y dirección de cada tema. */
export const ancla = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&[a-z0-9#]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Los `n` del inicio: primero los marcados como importantes y, si faltan, los más recientes. */
export const paraPortada = <T extends { data: { fecha: Date; destacado?: boolean } }>(posts: T[], n: number): T[] =>
  [...posts]
    .sort((a, b) => Number(!!b.data.destacado) - Number(!!a.data.destacado) || b.data.fecha.getTime() - a.data.fecha.getTime())
    .slice(0, n);

/** Otras guías para leer después: las que siguen en su mismo tema y, si faltan, las que siguen en la lista. Al ir en ronda, todas salen en alguna. */
export function relacionadas<T extends { id: string; data: { tema?: string } }>(post: T, posts: T[], n: number): T[] {
  const i = posts.findIndex((p) => p.id === post.id);
  const ronda = [...posts.slice(i + 1), ...posts.slice(0, i)];
  const mismo = (p: T) => !!p.data.tema && p.data.tema === post.data.tema;
  return [...ronda.filter(mismo), ...ronda.filter((p) => !mismo(p))].slice(0, n);
}

export const TEMAS = ['Cómo elegir', 'Uso del extintor', 'Mantenimiento', 'Normas', 'Prevención'] as const;
export const rutaTema = (tema: string) => `/blog/tema/${ancla(tema)}/`;

/** De la más nueva a la más antigua; con la misma fecha, por título. */
export const recientes = <T extends { data: { fecha: Date; titulo: string } }>(posts: T[]): T[] =>
  [...posts].sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime() || a.data.titulo.localeCompare(b.data.titulo, 'es'));

/** Las elegidas en el panel van primero, en su orden; un id que ya no existe se ignora. */
export function conPortada<T extends { id: string }>(posts: T[], elegidas: string[]): T[] {
  const primero = [...new Set(elegidas)].flatMap((id) => posts.find((p) => p.id === id) ?? []);
  return [...primero, ...posts.filter((p) => !primero.includes(p))];
}

/** Google corta los títulos largos: el nombre de la empresa va entero, corto o no va. */
export const tituloPagina = (titulo: string, marca: string, tope = 60): string =>
  [marca, marca.split(' ').slice(1).join(' ')].filter(Boolean).map((m) => `${titulo} | ${m}`).find((t) => t.length <= tope) ?? titulo;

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
