import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mensajeContacto } from './contacto.ts';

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
