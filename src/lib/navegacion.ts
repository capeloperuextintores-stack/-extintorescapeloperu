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

export const menuPrincipal: (Enlace & {
  icono: 'home' | 'package' | 'wrench' | 'users' | 'image' | 'newspaper';
  megaMenu?: 'productos' | 'servicios';
})[] = [
  { texto: 'Inicio', href: '/', icono: 'home' },
  { texto: 'Productos', href: '/productos/', icono: 'package', megaMenu: 'productos' },
  { texto: 'Servicios', href: '/servicios/', icono: 'wrench', megaMenu: 'servicios' },
  { texto: 'Nosotros', href: '/nosotros/', icono: 'users' },
  { texto: 'Galería', href: '/galeria/', icono: 'image' },
  { texto: 'Blog', href: '/blog/', icono: 'newspaper' },
];

export const enlaceContacto: Enlace = { texto: 'Contacto', href: '/contacto/' };

export async function obtenerMegaMenus() {
  const { getCollection } = await import('astro:content');
  const [categorias, productos, servicios] = await Promise.all([
    getCollection('categorias'),
    getCollection('productos'),
    getCollection('servicios'),
  ]);
  return { productos: megaMenuProductos(categorias, productos), servicios: megaMenuServicios(servicios) };
}
