import type { ComponentProps } from 'astro/types';
import type Icono from '../components/Icono.astro';
import type { Publico } from './publico.ts';
import { megaMenuProductos, megaMenuServicios, sinModelos } from './catalogo.ts';

export type NombreIcono = ComponentProps<typeof Icono>['name'];

export interface Enlace {
  texto: string;
  href: string;
  /** Si existe, solo lo ve ese público. */
  para?: Publico;
  /** En el menú: miniatura del producto o icono del servicio. */
  foto?: string;
  icono?: NombreIcono;
}

export interface Columna {
  titulo: string;
  /** Si existe, el título es un enlace (los de Productos enlazan a su categoría). */
  href?: string;
  icono?: NombreIcono;
  /** Línea corta bajo el título. */
  texto?: string;
  enlaces: Enlace[];
}

export interface MegaMenu {
  columnas: Columna[];
  verTodos: Enlace;
}

export const menuPrincipal: (Enlace & {
  icono: 'home' | 'package' | 'wrench' | 'users' | 'image' | 'newspaper' | 'store';
  megaMenu?: 'productos' | 'servicios';
})[] = [
  { texto: 'Inicio', href: '/', icono: 'home' },
  { texto: 'Productos', href: '/productos/', icono: 'package', megaMenu: 'productos' },
  { texto: 'Servicios', href: '/servicios/', icono: 'wrench', megaMenu: 'servicios' },
  { texto: 'Distribuidores', href: '/distribuidores/', icono: 'store' },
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
  return { productos: megaMenuProductos(categorias, sinModelos(productos)), servicios: megaMenuServicios(servicios) };
}
