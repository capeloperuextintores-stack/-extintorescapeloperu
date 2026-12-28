import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarcas, conPortada, indexar, minutosLectura, paraPortada, partirCuerpo, publicado, relacionadas, tieneMarca, tituloPagina } from './blog.ts';

test('publicado: oculta borradores y fechas futuras, con la hora de Lima', () => {
  const fecha = new Date('2026-12-15');
  assert.equal(publicado({ fecha }, new Date('2026-12-15T05:00:00Z')), true);
  assert.equal(publicado({ fecha }, new Date('2026-12-15T04:59:00Z')), false); // en Lima aún es 14
  assert.equal(publicado({ fecha, borrador: true }, new Date('2027-01-01')), false);
});

test('la marca de pasos se reconoce con espacios, escapada y con CRLF', () => {
  for (const m of ['[[pasos]]', '  [[pasos]] ', '\\[\\[pasos\\]\\]', '\\[\\[pasos]]', '[[Pasos]]']) {
    for (const s of ['\n', '\r\n']) {
      const cuerpo = ['uno', '', m, '', 'dos'].join(s);
      assert.ok(tieneMarca(cuerpo, 'pasos'), m);
      const partes = partirCuerpo(cuerpo, ['pasos']).map((p) => ('texto' in p ? p.texto.trim() : `<${p.bloque}>`));
      assert.deepEqual(partes, ['uno', '<pasos>', 'dos']);
    }
  }
  assert.equal(tieneMarca('vea los [[pasos]] abajo', 'pasos'), false);
  assert.equal(tieneMarca('[[lista]]', 'pasos'), false);
  assert.deepEqual(partirCuerpo('solo texto', []), [{ texto: 'solo texto' }]);
  // Sin marca van al final; repetida o sin datos no sale.
  assert.deepEqual(partirCuerpo('a\n[[lista]]\n[[lista]]\n[[pasos]]', ['lista']).map((p) => ('texto' in p ? p.texto.trim() : p.bloque)), ['a', 'lista']);
  assert.deepEqual(partirCuerpo('a', ['pasos', 'lista']), [{ texto: 'a' }, { bloque: 'pasos' }, { bloque: 'lista' }]);
});

test('conMarcas: cotizar a la mitad y preguntas antes de las fuentes, salvo que el autor elija', () => {
  const orden = (c: string) => partirCuerpo(conMarcas(c), ['cotizar', 'preguntas']).map((p) => ('texto' in p ? p.texto.match(/## \w+|intro/g)!.join() : p.bloque));
  const guia = 'intro\n\n## A\n\na\n\n## B\n\nb\n\n## C\n\nc\n\n## D\n\nd\n\n## Fuentes\n\n- x';
  assert.deepEqual(orden(guia), ['intro,## A,## B', 'cotizar', '## C,## D', 'preguntas', '## Fuentes']);
  assert.deepEqual(orden(guia.replace('## D', '[[cotizar]]\n\n## D').replace('## A', '[[preguntas]]\n\n## A')), ['intro', 'preguntas', '## A,## B,## C', 'cotizar', '## D,## Fuentes']);
  assert.deepEqual(orden('intro'), ['intro', 'preguntas', 'cotizar']);
  assert.deepEqual(orden('intro\n\n### Fuentes'), ['intro,## Fuentes', 'preguntas', 'cotizar']);
});

test('indexar: ids sin tildes, únicos y con el texto limpio', () => {
  const usados = new Set<string>();
  const r = indexar('<h2>¿A qué <em>distancia</em>?</h2><p>x</p><h2>Pasos</h2>', usados);
  assert.deepEqual(r.indice, [{ id: 'a-que-distancia', texto: '¿A qué distancia?' }, { id: 'pasos', texto: 'Pasos' }]);
  assert.match(r.html, /<h2 id="a-que-distancia">/);
  assert.equal(indexar('<h2>Pasos</h2>', usados).indice[0].id, 'pasos-2');
});

test('minutosLectura: nunca menos de 1', () => {
  assert.equal(minutosLectura('hola'), 1);
  assert.equal(minutosLectura('a '.repeat(600)), 3);
});

test('paraPortada: importantes primero, luego recientes, y no cambia la lista original', () => {
  const p = (id: string, dia: string, destacado?: boolean) => ({ id, data: { fecha: new Date(dia), destacado } });
  const lista = [p('viejo', '2026-01-01', true), p('medio', '2026-02-01'), p('nuevo', '2026-03-01', false)];
  assert.deepEqual(paraPortada(lista, 2).map((x) => x.id), ['viejo', 'nuevo']);
  assert.equal(lista[0].id, 'viejo');
  assert.equal(paraPortada(lista, 9).length, 3);
});

test('relacionadas: siguen las del mismo tema y todas salen en alguna', () => {
  const p = (id: string, tema?: string) => ({ id, data: { tema } });
  const lista = [p('a', 'Uso'), p('b', 'Otro'), p('c', 'Uso'), p('d'), p('e', 'Uso')];
  const de = (i: number, n: number) => relacionadas(lista[i], lista, n).map((x) => x.id);
  assert.deepEqual(de(0, 3), ['c', 'e', 'b']);
  assert.deepEqual(de(2, 2), ['e', 'a']);
  assert.deepEqual(de(3, 2), ['e', 'a']); // sin tema: las que siguen
  assert.deepEqual([...new Set(lista.flatMap((_, i) => de(i, 3)))].sort(), ['a', 'b', 'c', 'd', 'e']);
});

test('conPortada: en el orden elegido, sin repetir ni inventar', () => {
  const lista = ['a', 'b', 'c'].map((id) => ({ id }));
  assert.deepEqual(conPortada(lista, ['c', 'x', 'c', 'a']).map((x) => x.id), ['c', 'a', 'b']);
});

test('tituloPagina: cabe en Google', () => {
  assert.equal(tituloPagina('Corto', 'Extintores Capelo Perú'), 'Corto | Extintores Capelo Perú');
  assert.equal(tituloPagina('x'.repeat(44), 'Extintores Capelo Perú'), `${'x'.repeat(44)} | Capelo Perú`);
  assert.equal(tituloPagina('x'.repeat(57), 'Extintores Capelo Perú'), 'x'.repeat(57));
});
