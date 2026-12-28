import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publicado } from '../../lib/blog';
import { palabras, type Ficha } from '../../lib/busqueda';

/** Texto de cada guía para el buscador del blog; se descarga solo al buscar. Las fuentes no cuentan. */
export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => publicado(data));
  const texto = (...partes: (string | undefined)[]) => palabras(partes.join(' ').replace(/\[\[\w+\]\]|\]\([^)]*\)/g, ' ')).join(' ');
  const ficha = (d: (typeof posts)[number]['data']): Ficha => [texto(d.titulo), texto(d.tema, d.resumen, ...d.puntos), texto(...d.lista, d.cuerpo.split(/^## Fuentes/m)[0], ...d.preguntas.flatMap((p) => [p.pregunta, p.respuesta]))];
  return Response.json(Object.fromEntries(posts.map(({ id, data }) => [id, ficha(data)])));
};
