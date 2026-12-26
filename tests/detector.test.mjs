// El navegador debe dar el mismo puntaje que Python:  node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aTiempos, puntuar, rasgos } from '../docs/detector.js';

const leer = (n) => JSON.parse(readFileSync(new URL(`../docs/${n}`, import.meta.url)));
const modelo = leer('modelo.json'), caso = leer('caso.json');

test('coincide con el puntaje calculado en Python', () => {
  for (const quien of ['dueño', 'otra']) assert.ok(Math.abs(puntuar(modelo, caso.registro, caso[quien]) - caso.puntajes[quien]) < 1e-9, quien);
});

test('un intento idéntico no tiene diferencias', () => {
  const x = { pulsos: [0.1, 0.2, 0.15], pasos: [0.3, 0.2] }, r = rasgos(Array(10).fill(x), x);
  [0, 1, 0, 0].forEach((v, i) => assert.ok(Math.abs(r[i] - v) < 1e-5));
});

test('convierte pulsaciones en tiempos, aunque dos teclas se crucen', () => {
  const t = aTiempos([{ baja: 0, sube: 120 }, { baja: 100, sube: 180 }]);
  assert.deepEqual(t, { pulsos: [0.12, 0.08], pasos: [0.1] });
});
