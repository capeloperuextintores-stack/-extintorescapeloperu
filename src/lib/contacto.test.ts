import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mensajeFormulario, telefonoValido } from './contacto.ts';
import { DISTRITOS } from './distritos.ts';

const URL_WEB = 'https://www.extintorescapeloperu.com.pe/contacto/';

test('los valores se recortan y conservan sus saltos de línea; los vacíos no salen', () => {
  assert.equal(
    mensajeFormulario('Hola', [['Nombre', '  Ana  '], ['Teléfono', '   '], ['Detalle', 'línea 1\nlínea 2 ']], URL_WEB),
    `Hola\n\nNombre: Ana\nDetalle: línea 1\nlínea 2\n\nEnviado desde: ${URL_WEB}`,
  );
});

test('formulario de cotización: formato de la propuesta', () => {
  const m = mensajeFormulario(
    'Hola, Extintores Capelo. Quiero cotizar.',
    [['Nombre', 'Ana'], ['Teléfono', ''], ['Servicio', 'Recarga de extintores'], ['Distrito', 'Miraflores'], ['Detalle', '  ']],
    URL_WEB,
  );
  assert.equal(
    m,
    `Hola, Extintores Capelo. Quiero cotizar.\n\nNombre: Ana\n` +
      `Servicio: Recarga de extintores\nDistrito: Miraflores\n\nEnviado desde: ${URL_WEB}`,
  );
});

test('el distrito enviado es exactamente el elegido', () => {
  for (const distrito of DISTRITOS) {
    const m = mensajeFormulario('Hola', [['Distrito', distrito]], URL_WEB);
    assert.equal(m.split('\n')[2], `Distrito: ${distrito}`);
  }
});

test('distritos: 50 sin repetir en orden alfabético, más "Fuera de Lima" al final', () => {
  const lista = DISTRITOS.slice(0, -1);
  assert.equal(new Set(lista).size, 50);
  assert.deepEqual(lista, [...lista].sort((a, b) => a.localeCompare(b, 'es')));
  assert.equal(DISTRITOS.at(-1), 'Fuera de Lima');
});

test('sin campos rellenos queda una sola línea en blanco', () => {
  assert.equal(mensajeFormulario('Hola', [['Nombre', ' ']], URL_WEB), `Hola\n\nEnviado desde: ${URL_WEB}`);
});

test('telefonoValido: opcional; con texto, de 7 a 15 dígitos', () => {
  for (const s of ['', '   ', '954 150 054', '+51 (954) 150-054', '1234567', '123456789012345'])
    assert.ok(telefonoValido(s), s);
  for (const s of ['abc', '123456', '1234567890123456', '954150054a', '954.150.054', '+ - ( )'])
    assert.ok(!telefonoValido(s), s);
});
