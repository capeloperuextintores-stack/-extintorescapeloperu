import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { publicado } from '../lib/blog';
import { loBuscado } from '../lib/buscado';
import { modelosPorFamilia, ordenar, sinModelos } from '../lib/catalogo';
import { llano } from '../lib/coincide';
import { paraDe, publicosDe } from '../lib/publico';
import type { Hallazgo } from '../lib/hallazgos';

const PAGINAS = [
  ['Distribuidores', '/distribuidores/', 'mayorista recargador vacios repuestos por mayor'],
  ['Nosotros', '/nosotros/', 'empresa local direccion historia certificaciones'],
  ['Galería', '/galeria/', 'fotos videos trabajos'],
  ['Contacto', '/contacto/', 'telefono correo direccion horario mapa ubicacion'],
  ['Cotización', '/cotizacion/', 'precio cotizar pedido lista'],
];

/** Todo lo que encuentra el buscador del menú. Se pide recién al abrirlo. */
export const GET: APIRoute = async () => {
  const productos = await getCollection('productos');
  const categorias = new Map((await getCollection('categorias')).map((c) => [c.id, c.data.titulo]));
  const familias = modelosPorFamilia(productos);
  const guias = (await getCollection('blog')).filter((g) => publicado(g.data));
  const lista: Hallazgo[] = [
    ...ordenar(sinModelos(productos)).map((p) => {
      const para = paraDe(publicosDe(p.data));
      return { t: p.data.titulo_corto ?? p.data.titulo, h: `/productos/${p.data.categoria.id}/${p.id}/`, g: 'Producto' as const, b: `${llano(`${p.data.titulo_corto ?? ''} ${categorias.get(p.data.categoria.id)}`)} | ${loBuscado([p, ...(familias.get(p.id) ?? [])])}`, ...(p.data.imagen && { f: `/mini/producto-${p.id}.webp` }), ...(para && { p: para }) };
    }),
    ...ordenar(await getCollection('servicios')).map((s) => ({ t: s.data.titulo_corto ?? s.data.titulo, h: `/servicios/${s.id}/`, g: 'Servicio' as const, b: llano(`${s.data.titulo} ${s.data.titulo_corto ?? ''} ${s.data.resumen} ${s.data.grupo}`), ...(s.data.imagen && { f: `/mini/servicio-${s.id}.webp` }) })),
    ...PAGINAS.map(([t, h, b]) => ({ t, h, g: 'Página' as const, b: llano(`${t} ${b}`) })),
    ...guias.map((g) => ({ t: g.data.titulo, h: `/blog/${g.id}/`, g: 'Guía' as const, b: llano(g.data.titulo) })),
  ];
  return new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
