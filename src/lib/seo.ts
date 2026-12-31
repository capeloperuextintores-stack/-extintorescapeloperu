import type { Tramo } from './horario.ts';

// Posición 0 = domingo, como getUTCDay; en los datos el domingo es 7.
const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const quitarTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Para buscar sin tildes ni mayúsculas. */
export const normalizar = (s: string) => quitarTildes(s.toLowerCase()).trim();

/** Todas las palabras de la consulta deben aparecer en el texto. */
export const coincide = (texto: string, consulta: string) => {
  const t = normalizar(texto);
  return normalizar(consulta).split(/\s+/).every((palabra) => t.includes(palabra));
};

export interface Horario { '@type': 'OpeningHoursSpecification'; dayOfWeek: string[]; opens: string; closes: string }

export const horarioSchema = (h: Tramo[]): Horario[] =>
  h.map((t) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: t.dias_semana.map((d) => DIAS_EN[d % 7]),
    opens: t.desde,
    closes: t.hasta,
  }));

export interface SitioSeo {
  nombre_comercial: string;
  razon_social: string;
  ruc?: string;
  fundacion?: number;
  telefonos: string[];
  correos: string[];
  direcciones: { direccion: string; maps_url?: string }[];
  horario: Tramo[];
  redes: Record<string, string | undefined>;
}

export function localBusiness(sitio: SitioSeo, url: string, imagen = '/logo-capelo.png'): Record<string, unknown> {
  const origen = new URL(url).origin;
  const local = sitio.direcciones[0];
  const codigoPostal = local?.direccion.match(/\bLima (\d{5})\b/)?.[1];
  const telefonos = sitio.telefonos.map((t) => '+51' + t.replace(/\s/g, ''));
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${origen}/#negocio`,
    name: sitio.nombre_comercial,
    legalName: sitio.razon_social,
    ...(sitio.ruc && { taxID: sitio.ruc }),
    ...(sitio.fundacion && { foundingDate: String(sitio.fundacion) }),
    url: origen + '/',
    logo: `${origen}/logo-capelo.png`,
    image: `${origen}${imagen}`,
    telephone: telefonos[0],
    contactPoint: telefonos.map((telephone) => ({ '@type': 'ContactPoint', telephone, contactType: 'sales', areaServed: 'PE', availableLanguage: 'es' })),
    email: sitio.correos[0],
    address: {
      '@type': 'PostalAddress',
      // Distrito, ciudad y código van en sus propios campos.
      streetAddress: local?.direccion.split(', Independencia')[0],
      // shortcut: localidad fija; pasarla a ajustes si cambia de distrito
      addressLocality: 'Independencia',
      addressRegion: 'Lima',
      ...(codigoPostal && { postalCode: codigoPostal }),
      addressCountry: 'PE',
    },
    ...(local?.maps_url && { hasMap: local.maps_url }),
    openingHoursSpecification: horarioSchema(sitio.horario),
    sameAs: Object.values(sitio.redes).filter(Boolean),
  };
}

export function faqPage(preguntas: { pregunta: string; respuesta: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.pregunta,
      acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
    })),
  };
}

export function jsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

/** Google corta los títulos largos: el nombre de la empresa va entero, corto o no va. */
export const tituloPagina = (titulo: string, marca: string, tope = 60): string =>
  [marca, marca.split(' ').slice(1).join(' ')].filter(Boolean).map((m) => `${titulo} | ${m}`).find((t) => t.length <= tope) ?? titulo;

/** El título de un producto para Google: sin lo que sobra cuando no cabe. El de la página no cambia. */
export const tituloProducto = (titulo: string, tope = 60): string =>
  titulo.length <= tope ? titulo : titulo.replace(/,? con certificación UL$/, ' UL').replace('portátil americano', 'americano');
