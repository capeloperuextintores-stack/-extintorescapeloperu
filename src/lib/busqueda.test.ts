import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { palabras, preparar, raiz, type Ficha } from './busqueda.ts';

const guias: Record<string, Ficha> = Object.fromEntries(
  readdirSync('src/content/blog').map((f) => {
    const d = JSON.parse(readFileSync(`src/content/blog/${f}`, 'utf8'));
    return [f.slice(0, -5), [d.titulo, [d.tema, d.resumen, ...(d.puntos ?? [])].join(' '), d.cuerpo]];
  }),
);
const buscar = preparar(guias);
const primeras = (q: string, n = 1) => buscar(q).ids.slice(0, n);

test('raiz y palabras: plurales, signos y CO₂', () => {
  assert.equal(raiz('extintores'), raiz('extintor'));
  assert.equal(raiz('recargas'), raiz('recarga'));
  assert.equal(raiz('clases'), raiz('clase'));
  assert.equal(raiz('luces'), raiz('luz'));
  assert.deepEqual(palabras('¿Señales de CO₂, 40%?'), ['senales', 'de', 'co2', '40']);
});

test('los signos y los plurales no cambian el resultado', () => {
  for (const [a, b] of [['¿Cuánto cuesta?', 'cuanto cuesta'], ['extintor, vencido', 'extintor vencido'], ['extintores vencidos', 'extintor vencido'], ['recargas', 'recarga']]) {
    assert.ok(buscar(b).ids.length, b);
    assert.deepEqual(buscar(a).ids, buscar(b).ids, a);
  }
  // El monto sale de la guía: cambia cada enero con la UIT.
  const monto = JSON.stringify(guias['multas-municipales-por-extintores']).match(/S\/ [\d,]+/)?.[0];
  assert.ok(monto);
  for (const q of ['40%', monto]) assert.ok(buscar(q).ids.length, q);
});

test('la guía que trata del tema sale primera', () => {
  const casos: [string, string][] = [
    ['gas', 'fuga-de-gas-que-hacer'],
    ['cada cuánto recargar', 'cada-cuanto-recargar-un-extintor'],
    ['señales', 'senales-de-seguridad-colores-y-norma'],
    ['señalización', 'senales-de-seguridad-colores-y-norma'],
    ['prueba hidrostática', 'prueba-hidrostatica-de-extintores'],
    ['extintores vencidos', 'extintor-vencido-como-saberlo'],
    ['precio', 'cuanto-cuesta-un-extintor'],
    ['cuánto cuesta recargar', 'cuanto-cuesta-recargar-un-extintor'],
    ['formato inspección excel', 'formato-inspeccion-mensual-de-extintores'],
    ['checklist extintores', 'formato-inspeccion-mensual-de-extintores'],
    ['tipos de extintores y su uso', 'tipos-de-extintores-y-para-que-sirven'],
    ['certificado de operatividad', 'certificado-de-operatividad-de-extintores'],
    ['constancia de operatividad', 'certificado-de-operatividad-de-extintores'],
    ['requisitos itse riesgo alto', 'requisitos-itse-segun-nivel-de-riesgo'],
    ['multas', 'multas-municipales-por-extintores'],
    ['luces de emergencia', 'luces-de-emergencia-para-su-local'],
    ['uber', 'extintor-para-auto-taxi-y-carga'],
    ['botiquín', 'botiquin-para-negocio-que-debe-tener'],
  ];
  // Una guía retirada desde el panel no rompe la prueba.
  for (const [q, id] of casos) if (guias[id]) assert.deepEqual(primeras(q), [id], q);
  assert.ok(primeras('itse', 2).includes('como-sacar-el-certificado-itse'));
  assert.ok(primeras('recarga', 4).includes('que-incluye-la-recarga-de-un-extintor'));
});

test('otras palabras, palabras a medias y una letra cambiada', () => {
  assert.deepEqual(buscar('extinguidor').ids, buscar('extintor').ids);
  assert.ok(buscar('estintor').ids.length);
  assert.ok(buscar('hidros').ids.includes('prueba-hidrostatica-de-extintores'));
});

test('«gas» no encuentra «gasa» ni «gasto»', () => {
  const solo = preparar({ si: ['Fuga', '', 'huele a gas'], no: ['Curar', '', 'una gasa y un gasto'] });
  assert.deepEqual(solo('gas').ids, ['si']);
  assert.ok(solo('gas').marcar('gas,') && !solo('gas').marcar('gasa'));
});

test('sin resultados y consultas vacías', () => {
  assert.deepEqual(buscar('xqz').ids, []);
  for (const q of ['', '¿?', '%']) assert.deepEqual(buscar(q).ids, []);
});
