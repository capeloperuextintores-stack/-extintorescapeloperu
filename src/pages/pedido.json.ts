import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { indiceCotizacion } from '../lib/catalogo';

/** Lo que la barra de cotización necesita del catálogo. Se pide recién al agregar algo. */
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(indiceCotizacion(await getCollection('productos'), await getCollection('servicios'))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
