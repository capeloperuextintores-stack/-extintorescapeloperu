export interface DatosContacto { nombre: string; telefono: string; interes: string; mensaje: string }

/** Saludo, una línea "Etiqueta: valor" por campo no vacío y la página de origen. */
export function mensajeFormulario(saludo: string, campos: [string, string][], urlWeb: string): string {
  const lineas = campos
    .map(([etiqueta, valor]) => [etiqueta, valor.trim()])
    .filter(([, valor]) => valor)
    .map(([etiqueta, valor]) => `${etiqueta}: ${valor}`);
  return [saludo, '', ...(lineas.length ? [...lineas, ''] : []), `Enviado desde: ${urlWeb}`].join('\n');
}

/** El teléfono es opcional; si hay texto, de 7 a 15 dígitos con espacios, + - ( ). */
export function telefonoValido(s: string): boolean {
  const t = s.trim();
  if (!t) return true;
  const digitos = t.replace(/\D/g, '').length;
  return /^[\d\s+()-]+$/.test(t) && digitos >= 7 && digitos <= 15;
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
