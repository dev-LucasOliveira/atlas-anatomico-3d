import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MUSCLE_NAMES_PT } from '../src/data/muscleNamesPt.js';
import { resolveDynamicAnatomyEntry } from '../src/utils/zAnatomyCatalog.js';

function meshNames(file) {
  const glb = readFileSync(new URL(`../public/models/${file}`, import.meta.url));
  const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  return nodes
    .filter((node) => node.mesh !== undefined && !/\.[jtg]$/.test(node.name))
    .map((node) => node.name);
}

const baseName = (name) => name.replace(/\.[lr]$/, '').replace(/^\((.*)\)$/, '$1').trim();
const ptName = (name) => resolveDynamicAnatomyEntry(name, 'muscular').names.pt;

test('toda estrutura do modelo muscular tem tradução', () => {
  const missing = meshNames('muscles.glb').map(baseName).filter((name) => !MUSCLE_NAMES_PT[name]);
  assert.deepEqual([...new Set(missing)], []);
});

test('nenhum nome em português sobra com palavras em inglês', () => {
  const english = /\b(of|head|part|muscles?|bursae?|sheath|tendon|long|short|deep|superior bursa)\b/i;
  const mixed = meshNames('muscles.glb').map(ptName).filter((name) => english.test(name));
  assert.deepEqual(mixed, []);
});

test('usa a ordem das palavras do português', () => {
  assert.equal(ptName('Long head of biceps femoris.l'), 'Cabeça Longa do Músculo Bíceps Femoral Esquerda');
  assert.equal(ptName('Gracilis muscle.r'), 'Músculo Grácil Direito');
});

test('o lado concorda em gênero e número', () => {
  assert.match(ptName('Anserine bursa.r'), /^Bolsa Anserina Direita$/);
  assert.match(ptName('Intermuscular gluteal bursae.l'), / Esquerdas$/);
  assert.match(ptName('External intercostal muscles.l'), / Esquerdos$/);
  assert.match(ptName('Linea alba.r'), / Direita$/);
});
