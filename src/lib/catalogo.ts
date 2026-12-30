import type { Columna, MegaMenu, NombreIcono } from './navegacion.ts';
import { NOMBRE_PUBLICO, opcionesDePublico, paraDe, primerosPorPublico, publicosDe, type Publico } from './publico.ts';

// Tipos estructurales: así este módulo no depende de astro:content.
interface Entrada {
  id: string;
  data: { titulo: string; titulo_corto?: string; orden?: number; en_menu?: boolean };
}
interface Categoria extends Entrada {
  data: Entrada['data'] & { icono?: NombreIcono; menu_texto?: string };
}
interface Producto extends Entrada {
  data: Entrada['data'] & { categoria: { id: string }; publico?: string[]; familia?: { id: string } };
}
interface Servicio extends Entrada {
  data: Entrada['data'] & { grupo: string; icono?: NombreIcono };
}
export interface Fila {
  grupo?: string;
  nombre: string;
  valor: string;
}

export const GRUPOS_SERVICIO = ['Mantenimiento', 'Capacitaciones', 'Instalaciones'];

const GRUPO_MENU: Record<string, { icono: NombreIcono; texto: string }> = {
  Mantenimiento: { icono: 'wrench', texto: 'Recarga y pruebas' },
  Capacitaciones: { icono: 'graduation-cap', texto: 'Teoría y práctica' },
  Instalaciones: { icono: 'shield-check', texto: 'Lo dejamos colocado' },
};

export function ordenar<T extends Entrada>(entradas: T[]): T[] {
  return [...entradas].sort(
    (a, b) =>
      (a.data.orden ?? Infinity) - (b.data.orden ?? Infinity) ||
      a.data.titulo.localeCompare(b.data.titulo, 'es'),
  );
}

export function agruparPorCategoria<C extends Entrada, P extends Producto>(
  categorias: C[],
  productos: P[],
): Map<string, P[]> {
  const mapa = new Map<string, P[]>(ordenar(categorias).map((c) => [c.id, []]));
  for (const p of ordenar(productos)) {
    const lista = mapa.get(p.data.categoria.id);
    if (!lista) {
      throw new Error(`Producto "${p.id}" apunta a la categoría "${p.data.categoria.id}", que no existe`);
    }
    lista.push(p);
  }
  return mapa;
}

/**
 * Id del producto principal de un modelo. Tolera lo que se puede elegir mal en el panel: si apunta a otro modelo,
 * vale la familia de ese modelo; si apunta a sí mismo, en círculo o a un producto borrado, queda como producto suelto.
 */
export function familiaDe(p: Producto, productos: Producto[]): string | undefined {
  const vistos = new Set([p.id]);
  let id = p.data.familia?.id;
  while (id) {
    const madre = productos.find((x) => x.id === id);
    if (!madre || vistos.has(id)) return undefined;
    if (!madre.data.familia) return id;
    vistos.add(id);
    id = madre.data.familia.id;
  }
  return undefined;
}

/** Los modelos de cada familia: id del producto principal -> sus modelos. */
export function modelosPorFamilia<P extends Producto>(productos: P[]): Map<string, P[]> {
  const mapa = new Map<string, P[]>();
  for (const p of ordenar(productos)) {
    const id = familiaDe(p, productos);
    if (id) mapa.set(id, [...(mapa.get(id) ?? []), p]);
  }
  return mapa;
}

/** Lo que sale en el catálogo general: sin los modelos. Una familia la ve quien pueda comprar alguno de sus modelos. */
export function sinModelos<P extends Producto>(productos: P[]): P[] {
  const familias = modelosPorFamilia(productos);
  return productos
    .filter((p) => !familiaDe(p, productos))
    .map((p) => {
      const modelos = familias.get(p.id);
      if (!modelos) return p;
      const publico = [...new Set(modelos.flatMap((m) => publicosDe(m.data)))].map((x) => NOMBRE_PUBLICO[x]);
      return { ...p, data: { ...p.data, publico } };
    });
}

/** Destacados primero y luego el resto, cada bloque en su orden, hasta `n`. */
export function productosPortada<P extends Entrada & { data: { destacado?: boolean } }>(productos: P[], n = 12): P[] {
  return ordenar(productos)
    .sort((a, b) => Number(!!b.data.destacado) - Number(!!a.data.destacado))
    .slice(0, n);
}

export function megaMenuProductos(categorias: Categoria[], productos: (Producto & { data: { imagen?: string } })[]): MegaMenu {
  const grupos = agruparPorCategoria(categorias, productos);
  const columnas: Columna[] = ordenar(categorias).map((c) => ({
    titulo: c.data.titulo,
    href: `/productos/${c.id}/`,
    ...(c.data.icono && { icono: c.data.icono }),
    ...(c.data.menu_texto && { texto: c.data.menu_texto }),
    // 8 por público: el título de la columna enlaza a la categoría, donde están todos.
    enlaces: primerosPorPublico(grupos.get(c.id)!.filter((p) => p.data.en_menu), 8).map(({ item: p, para }) => ({
      texto: p.data.titulo_corto ?? p.data.titulo,
      href: `/productos/${c.id}/${p.id}/`,
      ...(para && { para }),
      ...(p.data.imagen && { foto: `/mini/producto-${p.id}.webp` }),
    })),
  }));
  return { columnas, verTodos: { texto: 'Ver todos los productos', href: '/productos/' } };
}

export function megaMenuServicios(servicios: Servicio[]): MegaMenu {
  const columnas = GRUPOS_SERVICIO.map((g) => ({
    titulo: g,
    ...GRUPO_MENU[g],
    enlaces: ordenar(servicios)
      .filter((s) => s.data.grupo === g && s.data.en_menu)
      .map((s) => ({ texto: s.data.titulo_corto ?? s.data.titulo, href: `/servicios/${s.id}/`, ...(s.data.icono && { icono: s.data.icono }) })),
  })).filter((c) => c.enlaces.length > 0);
  return { columnas, verTodos: { texto: 'Ver todos los servicios', href: '/servicios/' } };
}

/** Productos comparten categoría; servicios, grupo. Primero los que comparten clave, sin el actual. */
export function relacionados<T extends Entrada & { data: { grupo?: string; categoria?: { id: string }; familia?: { id: string } } }>(
  actual: T,
  todos: T[],
  n = 3,
): T[] {
  const clave = (e: T) => e.data.grupo ?? e.data.categoria?.id;
  const otros = ordenar(todos).filter((e) => e.id !== actual.id);
  // Primero sus hermanos de familia, después su categoría o grupo.
  const hermano = (e: T) => !!actual.data.familia && e.data.familia?.id === actual.data.familia.id;
  const peso = (e: T) => (hermano(e) ? 0 : clave(e) === clave(actual) ? 1 : 2);
  return otros.sort((a, b) => peso(a) - peso(b)).slice(0, n);
}

/** `para`: el único público que lo compra; sin él, los dos. `foto`: tiene miniatura en /mini/.
 * `detalles`: palabras con que el cotizador del servicio arma la opción («CO2 · 5 kg · Se usaron»). */
export interface EntradaCotizacion { titulo: string; href: string; opciones: string[]; para?: Publico; foto?: true; detalles?: string[] }

/** Cruza capacidades y presentaciones ("4 kg · Vacío"); si falta una lista, queda la otra. */
export function opcionesProducto(capacidades: string[] = [], presentaciones: string[] = []): string[] {
  if (!presentaciones.length) return capacidades;
  if (!capacidades.length) return presentaciones;
  return capacidades.flatMap((c) => presentaciones.map((p) => `${c} · ${p}`));
}

/** Lo que de verdad se ofrece: si solo lo compra el cliente final, no sale la presentación vacía. */
export function opcionesVendidas(d: { capacidades?: string[]; presentaciones?: string[]; publico?: string[] }): string[] {
  const todas = opcionesProducto(d.capacidades, d.presentaciones);
  return [...new Set(publicosDe(d).flatMap((p) => opcionesDePublico(todas, p)))];
}

/** Índice para /cotizacion/: claves `producto:<id>` y `servicio:<id>`. */
export function indiceCotizacion(
  productos: (Producto & { data: { capacidades?: string[]; presentaciones?: string[]; imagen?: string } })[],
  servicios: (Servicio & { data: { opciones?: string[]; imagen?: string; cotizador_tipos?: { nombre: string; capacidades: { nombre: string }[] }[]; cotizador_estados?: string[] } })[],
): Record<string, EntradaCotizacion> {
  const indice: Record<string, EntradaCotizacion> = {};
  const foto = (d: { imagen?: string }) => (d.imagen ? { foto: true as const } : {});
  for (const p of productos) {
    const para = paraDe(publicosDe(p.data));
    indice[`producto:${p.id}`] = {
      titulo: p.data.titulo,
      href: `/productos/${p.data.categoria.id}/${p.id}/`,
      opciones: opcionesVendidas(p.data),
      ...(para && { para }),
      ...foto(p.data),
    };
  }
  for (const s of servicios) {
    const tipos = s.data.cotizador_tipos ?? [];
    const detalles = [...new Set([...tipos.flatMap((t) => [t.nombre, ...t.capacidades.map((c) => c.nombre)]), ...(s.data.cotizador_estados ?? [])])];
    indice[`servicio:${s.id}`] = { titulo: s.data.titulo, href: `/servicios/${s.id}/`, opciones: s.data.opciones ?? [], ...(tipos.length && { detalles }), ...foto(s.data) };
  }
  return indice;
}

export function agruparEspecificaciones(filas: Fila[]): { grupo?: string; filas: Fila[] }[] {
  const sin = filas.filter((f) => !f.grupo);
  const grupos = new Map<string, Fila[]>();
  for (const f of filas) if (f.grupo) grupos.set(f.grupo, [...(grupos.get(f.grupo) ?? []), f]);
  return [...(sin.length ? [{ filas: sin }] : []), ...[...grupos].map(([grupo, filas]) => ({ grupo, filas }))];
}

const AGENTES: Record<string, string> = { PQS: 'Polvo químico seco (PQS)', CO2: 'Gas carbónico (CO2)' };

/** Lo que se sabe del producto por sus campos (tipo, agente…), salvo lo que ya digan sus especificaciones. */
export function detallesProducto(d: {
  tipo?: string;
  agente?: string;
  origen?: string;
  certificacion?: string;
  especificaciones?: Fila[];
}): Fila[] {
  const filas = (d.especificaciones ?? []).filter((f) => !f.grupo);
  const falta = (...nombres: string[]) => !filas.some((f) => nombres.includes(f.nombre));
  const extintor = d.tipo && d.tipo !== 'Accesorio' && d.tipo !== 'Señalización';
  return [
    { nombre: 'Tipo', valor: extintor && falta('Tipo') ? `Extintor ${d.tipo!.toLowerCase()}` : '' },
    { nombre: 'Agente', valor: d.agente && falta('Agente', 'Se carga con') ? (AGENTES[d.agente] ?? d.agente) : '' },
    { nombre: 'Origen', valor: d.origen && falta('Procedencia', 'Origen') ? d.origen : '' },
    { nombre: 'Certificación', valor: d.certificacion && falta('Certificación') ? d.certificacion : '' },
    ...filas,
  ].filter((f) => f.valor && !['No aplica', 'Sin certificación'].includes(f.valor));
}

/** Hasta 3 datos clave de la tarjeta, en orden fijo; lo vacío o "No aplica" no sale. */
export function fichaCorta(d: {
  tipo?: string;
  capacidades?: string[];
  agente?: string;
  presentaciones?: string[];
  origen?: string;
}): { nombre: string; valor: string }[] {
  // En accesorios y señalización, "capacidades" son modelos o medidas, no capacidad.
  const sinCapacidad = d.tipo === 'Accesorio' || d.tipo === 'Señalización';
  const dato = (v?: string) => (v === 'No aplica' ? '' : (v ?? ''));
  return [
    { nombre: 'Capacidad', valor: sinCapacidad ? '' : (d.capacidades?.join(' · ') ?? '') },
    { nombre: 'Agente', valor: dato(d.agente) },
    { nombre: 'Presentación', valor: d.presentaciones?.join(' / ') ?? '' },
    { nombre: 'Origen', valor: dato(d.origen) },
  ]
    .filter((f) => f.valor)
    .slice(0, 3);
}

/** Medidas en una línea, de menor a mayor: "10 · 15 · 20 lb". Se leen de textos como "Cono de PVC de 45 cm (18\")"; si hay varias unidades, gana la más repetida. */
export function tallas(textos: string[]): string {
  const porUnidad = new Map<string, Map<string, number>>();
  for (const t of textos) {
    const m = /(\d+(?:\.\d+)?(?:(?:,| y| ×) \d+(?:\.\d+)?)*)\s?(kg|lb|cm|mm|m|L|PSI|hilos|%|")(?![\p{L}\d])/u.exec(t.replace(/\([^)]*\)/g, ''));
    if (!m) continue;
    const valores = porUnidad.get(m[2]) ?? porUnidad.set(m[2], new Map()).get(m[2])!;
    for (const v of m[1].split(/, | y /)) valores.set(v, (valores.get(v) ?? 0) + 1);
  }
  const veces = (v: Map<string, number>) => [...v.values()].reduce((a, b) => a + b, 0);
  const [unidad, valores] = [...porUnidad].sort((a, b) => veces(b[1]) - veces(a[1]))[0] ?? [];
  if (!unidad || !valores) return '';
  const orden = [...valores.keys()].sort((a, b) => parseFloat(a) - parseFloat(b));
  return unidad === '"' ? orden.map((v) => `${v}"`).join(' · ') : `${orden.join(' · ')} ${unidad}`;
}

/** Línea bajo el nombre corto de un extintor: lo que el nombre no dice de origen, agente, carga y tamaños. */
export function lineaTarjeta(d: { nombre: string; origen?: string; agente?: string; presentacion?: string; accesorios?: boolean; medidas?: string }): string {
  const plano = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const nombre = plano(d.nombre);
  const falta = (v?: string) => (v && v !== 'No aplica' && !nombre.includes(plano(v).split(' ')[0]) ? v : '');
  const vacio = d.presentacion === 'Vacío';
  const agente = vacio ? '' : falta(d.agente);
  const carga = vacio && d.accesorios ? 'Vacío, con accesorios' : agente === 'PQS' ? 'Cargado con PQS ABC' : (d.presentacion ?? '');
  const valores = (d.medidas ?? '').split(' · ');
  const medidas = valores.length > 1 ? `${valores[0]} ${valores.length > 2 ? 'a' : 'y'} ${valores.at(-1)}` : valores[0];
  return [agente === 'PQS' ? '' : agente, falta(d.origen), carga, medidas].filter(Boolean).join(' · ');
}

/** Primeros ítems de la primera lista markdown, sin negritas ni punto final. */
export function puntosIncluye(md = '', max = 3): string[] {
  const lista = md.match(/(?:^[-*] .*(?:\r?\n|$))+/m)?.[0] ?? '';
  return lista
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(0, max)
    .map((l) => l.slice(2).replaceAll('**', '').trim().replace(/\.$/, ''));
}

/** Rótulo de esa lista: la línea en negrita o el encabezado que la precede; si no hay, "Incluye". */
export function rotuloIncluye(md = ''): string {
  const antes = md.slice(0, Math.max(md.search(/^[-*] /m), 0)).trimEnd();
  const rotulo = /(?:^|\n)(?:\*\*|#{2,4} )([^\n]*)$/.exec(antes)?.[1].replaceAll('*', '').replace(/[:.]$/, '').trim();
  return !rotulo || rotulo === 'Qué incluye' ? 'Incluye' : rotulo;
}

/** Parte el nombre en dos renglones: «Luces de emergencia» → «Luces» y «de emergencia». */
export function partirNombre(nombre: string): [string, string] {
  const m = /^(.+?)\s+((?:de |y |en )?\S+)$/.exec(nombre.trim());
  return m ? [m[1], m[2]] : ['', nombre.trim()];
}

/** La descripción de un servicio en piezas: entrada, foto, datos con título («**Costo:** …») y párrafos sueltos. La primera lista sale aparte, con puntosIncluye. */
export function partesServicio(md = '') {
  const bloques = md.trim().split(/(?:\r?\n){2,}/).filter(Boolean);
  const lista = bloques.findIndex((b) => /^[-*] /.test(b));
  const conRotulo = lista > 0 && /^(?:\*\*[^*]+\*\*|#{2,4} .+)$/.test(bloques[lista - 1]);
  const partes = {
    intro: bloques.slice(0, Math.max(conRotulo ? lista - 1 : lista, 0)).join('\n\n'),
    foto: undefined as { imagen: string; alt: string } | undefined,
    datos: [] as { titulo: string; texto: string }[],
    sueltos: [] as string[],
  };
  let abierto: { titulo: string; texto: string } | undefined;
  for (const b of bloques.slice(lista + 1)) {
    const foto = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(b);
    const dato = /^(?:\*\*([^*]+)\*\*|#{2,4} (.+))\s*([\s\S]*)$/.exec(b);
    if (foto && !partes.foto) partes.foto = { alt: foto[1], imagen: foto[2] };
    else if (dato && (!dato[3] || /:$/.test(dato[1] ?? ''))) {
      const texto = dato[3].replace(/^\p{Ll}/u, (l) => l.toUpperCase());
      partes.datos.push((abierto = { titulo: (dato[1] ?? dato[2]).replace(/:$/, ''), texto }));
      continue;
    } else if (abierto && !abierto.texto) abierto.texto = b;
    else partes.sueltos.push(b);
    abierto = undefined;
  }
  return partes;
}

/** Ni la cifra y su unidad ni las siglas (PQS-ABC) se separan al saltar de línea. */
export const sinPartir = (t: string) =>
  t.replace(/(\d) (?=(?:kg|lb|L|gal|cm|mm|m|PSI|litros|libras|kilos|hilos)\b)/g, '$1\u00a0').replace(/(\d) × (?=\d)/g, '$1\u00a0×\u00a0').replace(/([A-Z0-9]{2})-(?=[A-Z])/g, '$1-\u2060');

/** El título de una ficha en piezas: qué es, cuál es (va resaltado) y lo que se agrega al final, en letra chica. */
export function partesTitulo(titulo: string): { inicio: string; acento: string; cola: string } {
  const t = titulo.trim();
  const corte = /^(.{6,}?)(?:, | (?=(?:cargado|con certificación)\b|vacío, |\())(.+)$/.exec(t);
  const [cabeza, cola] = corte ? [corte[1], corte[2]] : [t, ''];
  const m = /^(.+?) ((?:de )?\d.*)$/.exec(cabeza) ?? /^(.+?) ((?:americano|asiático|para|contra|con)\b.*)$/.exec(cabeza) ?? /^(.+?) (de .+)$/.exec(cabeza);
  const [inicio, acento] = m ? [m[1], m[2]] : partirNombre(cabeza);
  return { inicio, acento, cola };
}

/** La descripción de un producto por subtítulos: la entrada y cada «## Título» con su texto. */
export function seccionesDescripcion(md = ''): { intro: string; secciones: { titulo: string; texto: string }[] } {
  const [intro, ...resto] = md.trim().split(/^## +/m);
  return { intro: intro.trim(), secciones: resto.map((s) => ({ titulo: s.split(/\r?\n/, 1)[0].trim(), texto: s.replace(/^.*(?:\r?\n|$)/, '').trim() })) };
}
