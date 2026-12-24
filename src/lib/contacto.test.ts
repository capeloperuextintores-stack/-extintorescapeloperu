import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mensajeContacto, mensajeFormulario, telefonoValido } from './contacto.ts';
import { DISTRITOS } from './distritos.ts';

const URL_WEB = 'https://www.extintorescapeloperu.com.pe/contacto/';

test('ejemplo exacto de la spec', () => {
  const esperado = [
    'Hola, Extintores Capelo. Les escribo desde la web.',
    '',
    'Nombre: Juan Pérez',
    'Teléfono: 987 654 321',
    'Interés: Recarga de extintores',
    'Mensaje: ¿Atienden los sábados?',
    '',
    'Enviado desde: https://www.extintorescapeloperu.com.pe/contacto/',
  ].join('\n');
  assert.equal(
    mensajeContacto(
      { nombre: 'Juan Pérez', telefono: '987 654 321', interes: 'Recarga de extintores', mensaje: '¿Atienden los sábados?' },
      URL_WEB,
    ),
    esperado,
  );
});

test('solo nombre: sin líneas opcionales', () => {
  const m = mensajeContacto({ nombre: 'Ana', telefono: '', interes: '', mensaje: '' }, URL_WEB);
  assert.equal(m, `Hola, Extintores Capelo. Les escribo desde la web.\n\nNombre: Ana\n\nEnviado desde: ${URL_WEB}`);
});

test('espacios se omiten y los valores se recortan', () => {
  const m = mensajeContacto({ nombre: '  Ana  ', telefono: '   ', interes: ' Otro ', mensaje: ' \n ' }, URL_WEB);
  assert.match(m, /^Nombre: Ana$/m);
  assert.match(m, /^Interés: Otro$/m);
  assert.doesNotMatch(m, /Teléfono|Mensaje/);
});

test('el mensaje conserva sus saltos de línea', () => {
  const m = mensajeContacto({ nombre: 'Ana', telefono: '', interes: '', mensaje: 'línea 1\nlínea 2' }, URL_WEB);
  assert.match(m, /Mensaje: línea 1\nlínea 2\n/);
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
