import { coincide, llano, palabrasDe } from './coincide.ts';
import type { Publico } from './publico.ts';

/** Una entrada de /buscar.json: título, enlace, grupo, texto que se busca, foto y para quién. */
export interface Hallazgo {
  t: string;
  h: string;
  g: 'Producto' | 'Servicio' | 'Guía' | 'Página';
  b: string;
  f?: string;
  p?: Publico;
}

/** Los `n` mejores: lo que lo dice en el nombre, luego productos y servicios, y al final las guías. Lo que ese público no compra no sale. */
export function buscarEn(lista: Hallazgo[], consulta: string, publico: Publico, n = 7): Hallazgo[] {
  const palabras = palabrasDe(consulta);
  if (!palabras.length) return [];
  const suyos = lista.filter((x) => (!x.p || x.p === publico) && coincide(x.b, palabras));
  const puesto = (x: Hallazgo) => (x.g !== 'Guía' && coincide(llano(x.t), palabras) ? 0 : x.g === 'Producto' || x.g === 'Servicio' ? 1 : 2);
  return suyos.sort((a, b) => puesto(a) - puesto(b)).slice(0, n);
}
