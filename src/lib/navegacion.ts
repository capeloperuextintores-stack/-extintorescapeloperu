import { megaMenuProductos, megaMenuServicios } from './catalogo.ts';

export interface Enlace {
  texto: string;
  href: string;
}

export interface Columna {
  titulo: string;
  /** Si existe, el título es un enlace (los de Productos enlazan a su categoría). */
  href?: string;
  enlaces: Enlace[];
}

export interface MegaMenu {
  columnas: Columna[];
  verTodos: Enlace;
}

export const menuPrincipal: (Enlace & { megaMenu?: 'productos' | 'servicios' })[] = [
  { texto: 'Inicio', href: '/' },
  { texto: 'Productos', href: '/productos/', megaMenu: 'productos' },
  { texto: 'Servicios', href: '/servicios/', megaMenu: 'servicios' },
  { texto: 'Nosotros', href: '/nosotros/' },
  { texto: 'Galería', href: '/galeria/' },
  { texto: 'Blog', href: '/blog/' },
  { texto: 'Contacto', href: '/contacto/' },
];

export async function obtenerMegaMenus() {
  const { getCollection } = await import('astro:content');
  const [categorias, productos, servicios] = await Promise.all([
    getCollection('categorias'),
    getCollection('productos'),
    getCollection('servicios'),
  ]);
  return { productos: megaMenuProductos(categorias, productos), servicios: megaMenuServicios(servicios) };
}
