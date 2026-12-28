/** Buscador del blog: sin tildes ni signos, con plurales, otras formas de decir lo mismo y lo más importante primero. */

/** Texto de una guía por partes; pesa más el título, luego lo que la resume y al final el cuerpo. */
export type Ficha = [titulo: string, resumen: string, cuerpo: string];

/** NFKD también convierte «CO₂» en «co2». */
const plano = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const palabras = (s: string): string[] => plano(s).match(/[a-z0-9]+/g) ?? [];

/** Palabras que no dicen qué se busca. Las letras A, B, C, D y K son clases de fuego: «a» sola casi nunca lo es. */
const VACIAS = new Set(
  'a al ante cada como con cual cuales cuando cuanta cuantas cuanto cuantos de del donde e el en es esta este hay la las lo los me mi mis o para pero por que quien s se si sin sobre son su sus tengo un una uno unos y ya'.split(' '),
);

/** Lo que escribe la gente → cómo lo dicen las guías. */
const OTRAS: Record<string, string[]> = {
  extinguidor: ['extintor'],
  matafuego: ['extintor'],
  senaletica: ['senal'],
  senalizacion: ['senal'],
  letrero: ['senal'],
  costo: ['cuesta', 'precio'],
  precio: ['cuesta', 'precio'],
  tarifa: ['cuesta', 'precio'],
  vence: ['vence', 'vencido'],
  vencimiento: ['vence', 'vencido'],
  caduca: ['vence', 'vencido'],
  caducado: ['vencido'],
  manometro: ['manometro', 'aguja'],
  uber: ['taxi'],
  indeci: ['indeci', 'itse'],
  bodega: ['bodega', 'tienda'],
  checklist: ['formato', 'lista'],
  ficha: ['formato'],
  plantilla: ['formato', 'modelo'],
  constancia: ['constancia', 'certificado'],
};

/** Raíz corta: quita el plural y la vocal final. «extintores» → «extintor», «recargas» → «recarg», «luces» → «luz». */
export function raiz(p: string): string {
  let r = p;
  if (r.length > 4 && r.endsWith('ces')) r = r.slice(0, -3) + 'z';
  else if (r.length > 4 && /[^aeiou]es$/.test(r)) r = r.slice(0, -2);
  else if (r.length > 3 && r.endsWith('s')) r = r.slice(0, -1);
  return r.length > 4 ? r.replace(/[aeo]$/, '') : r;
}
const otras = new Map(Object.entries(OTRAS).map(([k, v]) => [raiz(k), v.map(raiz)]));

/** Una sola letra cambiada, de más o de menos: «estintor», «resipiente». */
function casi(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const resto = (s: string, n: number) => s.slice(i + n);
  return resto(a, 1) === resto(b, 1) || resto(a, 1) === resto(b, 0) || resto(a, 0) === resto(b, 1);
}

type Prueba = (palabra: string) => boolean;
/** De la más estricta a la más tolerante; se usa la primera que encuentra algo. */
const pruebas = (p: string): Prueba[] => {
  const r = raiz(p);
  const buscadas = otras.get(r) ?? [r];
  return [
    // La misma raíz, con terminación corta: «venc» acepta «vencido»; «gas» no acepta «gasa».
    (t) => buscadas.some((b) => raiz(t) === b || (b.length > 3 && t.startsWith(b) && t.length - b.length <= 3)),
    // Palabra a medio escribir.
    (t) => p.length > 1 && t.startsWith(p),
    (t) => r.length > 4 && casi(r, raiz(t)),
  ];
};

export interface Resultado {
  /** Ids, primero lo más importante. */
  ids: string[];
  /** ¿Esta palabra de la tarjeta es una de las buscadas? */
  marcar: Prueba;
}

export function preparar(fichas: Record<string, Ficha>) {
  const docs = Object.entries(fichas).map(([id, f]) => ({ id, partes: f.map(palabras) }));
  const todas = new Set(docs.flatMap((d) => d.partes.flat()));

  return (consulta: string): Resultado => {
    const escritas = palabras(consulta);
    const utiles = escritas.filter((p) => !VACIAS.has(p));
    const elegidas = (utiles.length ? utiles : escritas).map((p) => {
      const lista = pruebas(p);
      return lista.find((prueba) => [...todas].some(prueba)) ?? lista[0];
    });
    if (!elegidas.length) return { ids: [], marcar: () => false };
    // Las mismas palabras se repiten en muchas guías: se prueban una sola vez.
    const aciertos = elegidas.map((prueba) => new Set([...todas].filter(prueba)));

    const puntajes = docs.map(({ id, partes: [titulo, resumen, cuerpo] }) => {
      const enTitulo = titulo.filter((t) => !VACIAS.has(t));
      let puntos = 0;
      let cubiertas = 0;
      for (const s of aciertos) {
        const t = titulo.some((x) => s.has(x));
        const r = resumen.some((x) => s.has(x));
        const c = cuerpo.filter((x) => s.has(x)).length;
        if (!t && !r && !c) return { id, puntos: 0 };
        if (t) cubiertas++;
        puntos += (t ? 20 : 0) + (r ? 5 : 0) + Math.min(c, 10) * 0.5;
      }
      // Un título que trata solo de lo buscado va antes que uno que lo menciona.
      return { id, puntos: puntos + (20 * cubiertas) / Math.max(1, enTitulo.length) };
    });
    return {
      ids: puntajes.filter((x) => x.puntos > 0).sort((a, b) => b.puntos - a.puntos).map((x) => x.id),
      marcar: (t) => palabras(t).some((x) => aciertos.some((s) => s.has(x))),
    };
  };
}
