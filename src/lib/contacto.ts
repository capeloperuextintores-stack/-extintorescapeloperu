export interface DatosContacto { nombre: string; telefono: string; interes: string; mensaje: string }

/** Saludo, una línea "Etiqueta: valor" por campo no vacío y la página de origen. */
export function mensajeFormulario(saludo: string, campos: [string, string][], urlWeb: string): string {
  const lineas = campos
    .map(([etiqueta, valor]) => [etiqueta, valor.trim()])
    .filter(([, valor]) => valor)
    .map(([etiqueta, valor]) => `${etiqueta}: ${valor}`);
  return [saludo, '', ...lineas, '', `Enviado desde: ${urlWeb}`].join('\n');
}

export function mensajeContacto(d: DatosContacto, urlWeb: string): string {
  return mensajeFormulario(
    'Hola, Extintores Capelo. Les escribo desde la web.',
    [
      ['Nombre', d.nombre],
      ['Teléfono', d.telefono],
      ['Interés', d.interes],
      ['Mensaje', d.mensaje],
    ],
    urlWeb,
  );
}
