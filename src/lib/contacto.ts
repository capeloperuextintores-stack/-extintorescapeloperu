export interface DatosContacto { nombre: string; telefono: string; interes: string; mensaje: string }

export function mensajeContacto(d: DatosContacto, urlWeb: string): string {
  const campos: [string, string][] = [
    ['Nombre', d.nombre],
    ['Teléfono', d.telefono],
    ['Interés', d.interes],
    ['Mensaje', d.mensaje],
  ];
  const lineas = campos
    .map(([etiqueta, valor]) => [etiqueta, valor.trim()])
    .filter(([, valor]) => valor)
    .map(([etiqueta, valor]) => `${etiqueta}: ${valor}`);
  return ['Hola, Extintores Capelo. Les escribo desde la web.', '', ...lineas, '', `Enviado desde: ${urlWeb}`].join('\n');
}
