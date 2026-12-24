export async function obtenerSitio() {
  // import dinámico: así enlaceWhatsApp se puede probar fuera de Astro
  const { getEntry } = await import('astro:content');
  const entrada = await getEntry('ajustes', 'sitio');
  if (!entrada) throw new Error("Falta la entrada 'sitio' en la colección 'ajustes' (src/content/ajustes/sitio.json).");
  return entrada.data;
}

export function enlaceWhatsApp(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
