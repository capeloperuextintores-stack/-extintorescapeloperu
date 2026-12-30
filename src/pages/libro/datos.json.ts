import { getEntry } from 'astro:content';
import { obtenerSitio } from '../../lib/sitio';

/** Lo que enviar.php necesita de la empresa. Todo es público: ya sale en la web. */
export async function GET() {
  const sitio = await obtenerSitio();
  const { libro } = (await getEntry('legal', 'legal'))!.data;
  return new Response(
    JSON.stringify({
      nombre: sitio.nombre_comercial,
      razon_social: sitio.razon_social,
      ruc: sitio.ruc ?? '',
      direccion: sitio.direcciones[0].direccion,
      correo: libro.correo || sitio.correos[0],
      correo_envio: libro.correo_envio,
    }),
  );
}
