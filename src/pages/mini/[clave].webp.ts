import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import sharp from 'sharp';

/** Miniaturas para la lista de cotización: 160 px, en vez de la foto grande. */
export async function getStaticPaths() {
  const ficha = (tipo: string, entera: boolean) => (e: { id: string; data: { imagen?: string } }) =>
    e.data.imagen ? [{ params: { clave: `${tipo}-${e.id}` }, props: { imagen: e.data.imagen, entera } }] : [];
  return [
    ...(await getCollection('productos')).flatMap(ficha('producto', true)),
    ...(await getCollection('servicios')).flatMap(ficha('servicio', false)),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const foto = await sharp(`public${decodeURI(props.imagen)}`)
    .autoOrient()
    .resize(160, 160, { fit: props.entera ? 'contain' : 'cover', background: '#fff' })
    .flatten({ background: '#fff' })
    .webp({ quality: 78 })
    .toBuffer();
  return new Response(new Uint8Array(foto), { headers: { 'Content-Type': 'image/webp' } });
};
