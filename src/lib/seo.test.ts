import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fechaLarga } from './fecha.ts';
import { coincide, faqPage, horarioSchema, jsonLd, localBusiness, type SitioSeo } from './seo.ts';

test('horarioSchema: lunes a viernes y sábado', () => {
  const r = horarioSchema([
    { dias: 'Lunes a viernes', horas: '8:30 am – 6:00 pm' },
    { dias: 'Sábado', horas: '8:30 am – 4:00 pm' },
  ]);
  assert.deepEqual(r[0].dayOfWeek, ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  assert.equal(r[0].opens, '08:30');
  assert.equal(r[0].closes, '18:00');
  assert.deepEqual(r[1].dayOfWeek, ['Saturday']);
  assert.equal(r[1].closes, '16:00');
});

test('horarioSchema: 12 pm y 12 am', () => {
  const [r] = horarioSchema([{ dias: 'Domingo', horas: '12:00 am a 12:00 pm' }]);
  assert.equal(r.opens, '00:00');
  assert.equal(r.closes, '12:00');
});

test('horarioSchema: entrada ilegible se omite sin lanzar', () => {
  const r = horarioSchema([
    { dias: 'Feriados', horas: 'cerrado' },
    { dias: 'Lunes a sábado', horas: '9:00 am - 1:00 pm' },
  ]);
  assert.equal(r.length, 1);
  assert.equal(r[0].dayOfWeek.length, 6);
});

test('localBusiness con el sitio.json real', () => {
  const sitio = JSON.parse(readFileSync('src/content/ajustes/sitio.json', 'utf8')) as SitioSeo;
  const lb = localBusiness(sitio, 'https://www.extintorescapeloperu.com.pe/contacto/') as any;
  assert.equal(lb.telephone, '+51954150054');
  assert.equal(lb.address.addressCountry, 'PE');
  assert.equal(lb.sameAs.length, 4);
  assert.equal(lb.openingHoursSpecification.length, 2);
  assert.ok(!JSON.stringify(lb).includes('price'));
});

test('jsonLd escapa </script>', () => {
  const s = jsonLd({ a: '</script>' });
  assert.ok(!s.includes('</script>'));
  assert.equal(JSON.parse(s).a, '</script>');
});

test('fechaLarga no se desfasa un día', () => {
  assert.match(fechaLarga(new Date('2026-12-24')), /24 de diciembre de 2026/);
});

test('faqPage: una Question por pregunta, con su respuesta', () => {
  const r = faqPage([{ pregunta: '¿Entregan tarjeta?', respuesta: 'Sí.' }]) as any;
  assert.equal(r['@type'], 'FAQPage');
  assert.equal(r.mainEntity.length, 1);
  assert.equal(r.mainEntity[0].name, '¿Entregan tarjeta?');
  assert.equal(r.mainEntity[0].acceptedAnswer.text, 'Sí.');
});

test('coincide: sin tildes ni mayúsculas, todas las palabras', () => {
  assert.ok(coincide('¿Qué es la prueba hidrostática?', 'HIDROSTATICA prueba'));
  assert.ok(coincide('Recarga', '  '));
  assert.ok(!coincide('Recarga y mantenimiento', 'recarga precio'));
});
