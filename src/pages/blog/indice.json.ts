import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publicado } from '../../lib/blog';
import { normalizar } from '../../lib/seo';

/** Texto de cada guía para el buscador del blog; se descarga solo al buscar. */
export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => publicado(data));
  const texto = (s: string) => normalizar(s.replace(/\]\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N}.\s-]+/gu, ' ').replace(/\s+/g, ' '));
  return Response.json(Object.fromEntries(posts.map(({ id, data: d }) => [id, texto([d.titulo, d.tema, d.resumen, d.puntos.join(' '), d.lista.join(' '), d.cuerpo].join(' '))])));
};
