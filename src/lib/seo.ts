const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// Orden semana lunes a domingo, para que "Lunes a sábado" y "Sábado a domingo" sean rangos.
const SEMANA = [1, 2, 3, 4, 5, 6, 0];

const quitarTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Para buscar sin tildes ni mayúsculas. */
export const normalizar = (s: string) => quitarTildes(s.toLowerCase()).trim();

/** Todas las palabras de la consulta deben aparecer en el texto. */
export const coincide = (texto: string, consulta: string) => {
  const t = normalizar(texto);
  return normalizar(consulta).split(/\s+/).every((palabra) => t.includes(palabra));
};

const indiceDia = (s: string) => DIAS.map(quitarTildes).indexOf(quitarTildes(s.trim().toLowerCase()));

function hora(h: string, m: string, ampm: string): string {
  const n = (Number(h) % 12) + (ampm.toLowerCase() === 'pm' ? 12 : 0);
  return `${String(n).padStart(2, '0')}:${m}`;
}

export interface Horario { '@type': 'OpeningHoursSpecification'; dayOfWeek: string[]; opens: string; closes: string }

// Omite sin lanzar las entradas que no entiende.
export function horarioSchema(h: { dias: string; horas: string }[]): Horario[] {
  const salida: Horario[] = [];
  for (const { dias, horas } of h) {
    const partes = dias.split(/\s+a\s+/i);
    const ini = indiceDia(partes[0] ?? '');
    const fin = partes.length === 1 ? ini : partes.length === 2 ? indiceDia(partes[1]) : -1;
    const t = horas.match(/(\d{1,2}):(\d{2})\s*(am|pm)\s*(?:–|—|-|a)\s*(\d{1,2}):(\d{2})\s*(am|pm)/i);
    if (ini < 0 || fin < 0 || !t) continue;
    const i = SEMANA.indexOf(ini);
    const f = SEMANA.indexOf(fin);
    if (f < i) continue;
    salida.push({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SEMANA.slice(i, f + 1).map((d) => DIAS_EN[d]),
      opens: hora(t[1], t[2], t[3]),
      closes: hora(t[4], t[5], t[6]),
    });
  }
  return salida;
}

export interface SitioSeo {
  nombre_comercial: string;
  razon_social: string;
  telefonos: string[];
  correos: string[];
  direcciones: { direccion: string }[];
  horario: { dias: string; horas: string }[];
  redes: Record<string, string | undefined>;
}

export function localBusiness(sitio: SitioSeo, url: string): Record<string, unknown> {
  const origen = new URL(url).origin;
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: sitio.nombre_comercial,
    legalName: sitio.razon_social,
    url: origen + '/',
    logo: `${origen}/logo-capelo.png`,
    telephone: '+51' + (sitio.telefonos[0] ?? '').replace(/\s/g, ''),
    email: sitio.correos[0],
    address: {
      '@type': 'PostalAddress',
      streetAddress: sitio.direcciones[0]?.direccion,
      // shortcut: localidad fija; pasarla a ajustes si cambia de distrito
      addressLocality: 'Independencia',
      addressRegion: 'Lima',
      addressCountry: 'PE',
    },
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
