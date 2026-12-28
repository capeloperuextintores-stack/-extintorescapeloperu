import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { casoPorEstado, destino } from './pestanas.ts';

test('flechas dan la vuelta, Home y End van a los extremos', () => {
  assert.equal(destino('ArrowRight', 2, 3), 0);
  assert.equal(destino('ArrowLeft', 0, 3), 2);
  assert.equal(destino('Home', 2, 3), 0);
  assert.equal(destino('End', 0, 3), 2);
  assert.equal(destino('Enter', 1, 3), null);
});

test('los paneles apilados no se marcan con un booleano: data-activo="false" también cuenta como activo', () => {
  for (const archivo of ['Proceso', 'Casos']) {
    const fuente = readFileSync(new URL(`../components/inicio/${archivo}.astro`, import.meta.url), 'utf8');
    assert.match(fuente, /data-activo=\{i === 0 \? '' : undefined\}/, archivo);
  }
});

test('casoPorEstado: lo que se ve en el extintor lleva a su caso', () => {
  const casos = [
    { aguja: 'baja', precinto: 'roto' },
    { aguja: 'verde', precinto: 'intacto' },
    { aguja: 'baja', precinto: 'intacto' },
    { aguja: 'verde', precinto: 'roto' },
  ];
  assert.equal(casoPorEstado(casos, 'baja', 'roto'), 0);
  assert.equal(casoPorEstado(casos, 'verde', 'intacto'), 1);
  assert.equal(casoPorEstado(casos, 'baja', 'intacto'), 2);
  assert.equal(casoPorEstado(casos, 'alta', 'intacto'), 2);
  assert.equal(casoPorEstado(casos, 'alta', 'roto'), 3);
  assert.equal(casoPorEstado([], 'baja', 'roto'), -1);
});
