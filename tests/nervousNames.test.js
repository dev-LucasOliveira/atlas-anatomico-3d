import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { NERVOUS_ENTRIES } from '../src/data/nervousNamesPt.js';
import { resolveDynamicAnatomyEntry } from '../src/utils/zAnatomyCatalog.js';

function meshNames(file) {
  const glb = readFileSync(new URL(`../public/models/${file}`, import.meta.url));
  const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  return nodes
    .filter((node) => node.mesh !== undefined && node.name && !/\.[jtg]$/.test(node.name))
    .map((node) => node.name);
}

const baseName = (name) => name.replace(/\.[lr]$/, '').replace(/^\((.*)\)$/, '$1').trim();
const resolveNeuro = (name) => resolveDynamicAnatomyEntry(name, 'nervous');

test('toda estrutura do modelo nervoso tem entrada em NERVOUS_ENTRIES', () => {
  const missing = meshNames('nervous.glb')
    .map(baseName)
    .filter((name) => name && !NERVOUS_ENTRIES[name]);
  assert.deepEqual([...new Set(missing)], []);
});

test('nenhum nome do sistema nervoso em português sobra com palavras em inglês', () => {
  const english =
    /\b(of|nerves?|branch|branches|plexus|gyrus|gyri|sulcus|sulci|lobe|lobule|tract|root|roots|trunk|cord|fibres|eyeball|left|right|middle|deep|muscular|cutaneous)\b/i;
  const mixed = meshNames('nervous.glb')
    .map((name) => resolveNeuro(name).names.pt)
    .filter((pt) => english.test(pt));
  assert.deepEqual(mixed, []);
});

test('inclui nervos cranianos e periféricos essenciais em nervous.glb', () => {
  const names = new Set(meshNames('nervous.glb'));
  for (const required of [
    'Sciatic nerve.l',
    'Median nerve.r',
    'Ulnar nerve.l',
    'Radial nerve.r',
    'Femoral nerve.l',
    'Vagus nerve (X).l',
    'Trigeminal nerve (V).r',
    'Optic nerve (II).l',
  ]) {
    assert.ok(names.has(required), `Esperava encontrar ${required} em nervous.glb`);
  }
});

test('concordância de gênero, número, latim e regiões no sistema nervoso', () => {
  const sciatic = resolveNeuro('Sciatic nerve.l');
  assert.equal(sciatic.names.pt, 'Nervo Isquiático (Ciático) Esquerdo');
  assert.equal(sciatic.names.la, 'Nervus ischiadicus sinister');
  assert.equal(sciatic.region, 'lower_limb');

  const medianBranches = resolveNeuro('Common palmar digital branches of median nerve.r');
  assert.equal(medianBranches.names.pt, 'Ramos Digitais Palmares Comuns do Nervo Mediano Direitos');
  assert.equal(medianBranches.names.la, 'Nervi digitales palmares communes nervi mediani dextri');
  assert.equal(medianBranches.region, 'upper_limb');

  const roots = resolveNeuro('Roots of brachial plexus.l');
  assert.equal(roots.names.pt, 'Raízes do Plexo Braquial Esquerdas');
  assert.equal(roots.names.la, 'Radices plexus brachialis sinistrae');
  assert.equal(roots.region, 'upper_limb');

  const division = resolveNeuro('Anterior division of mandibular nerve.r');
  assert.equal(division.names.pt, 'Divisão Anterior do Nervo Mandibular (NC V3) Direita');
  assert.equal(division.names.la, 'Divisio anterior nervi mandibularis dextra');
  assert.equal(division.region, 'head');

  const intercostal = resolveNeuro('Intercostal nerves.l');
  assert.equal(intercostal.names.pt, 'Nervos Intercostais Esquerdos');
  assert.equal(intercostal.names.la, 'Nervi intercostales sinistri');
  assert.equal(intercostal.region, 'trunk');
});
