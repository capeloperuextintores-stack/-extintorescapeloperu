import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fechaLarga } from './fecha.ts';
import { coincide, faqPage, horarioSchema, jsonLd, localBusiness, tituloPagina, tituloProducto, type SitioSeo } from './seo.ts';

test('horarioSchema: días y horas de cada tramo', () => {
  assert.deepEqual(horarioSchema([{ dias_semana: [1, 2, 3, 4, 5], desde: '08:30', hasta: '18:00' }, { dias_semana: [6, 7], desde: '08:30', hasta: '16:00' }]), [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '08:30', closes: '16:00' },
  ]);
});

test('localBusiness con el sitio.json real', () => {
  const sitio = JSON.parse(readFileSync('src/content/ajustes/sitio.json', 'utf8')) as SitioSeo;
  const lb = localBusiness(sitio, 'https://www.extintorescapeloperu.com.pe/contacto/') as any;
  assert.equal(lb.telephone, '+51954150054');
  assert.equal(lb.taxID, sitio.ruc);
  assert.equal(lb.contactPoint.length, sitio.telefonos.length);
  assert.equal(lb.address.addressCountry, 'PE');
  assert.equal(lb.address.postalCode, '15311');
  assert.doesNotMatch(lb.address.streetAddress, /Independencia|15311/);
  assert.match(lb.hasMap, /^https:/);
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

test('tituloPagina: cabe en Google', () => {
  assert.equal(tituloPagina('Corto', 'Extintores Capelo Perú'), 'Corto | Extintores Capelo Perú');
  assert.equal(tituloPagina('x'.repeat(44), 'Extintores Capelo Perú'), `${'x'.repeat(44)} | Capelo Perú`);
  assert.equal(tituloPagina('x'.repeat(57), 'Extintores Capelo Perú'), 'x'.repeat(57));
});

test('tituloProducto: acorta solo lo que no cabe', () => {
  assert.equal(tituloProducto('Extintor Amerex de CO2 de 5 libras, con certificación UL'), 'Extintor Amerex de CO2 de 5 libras, con certificación UL');
  assert.equal(tituloProducto('Extintor Buckeye de agua desmineralizada de 9 litros, con certificación UL'), 'Extintor Buckeye de agua desmineralizada de 9 litros UL');
  assert.equal(tituloProducto('Extintor portátil americano de agua presurizada tipo A con certificación UL'), 'Extintor americano de agua presurizada tipo A UL');
});
