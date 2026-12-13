import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ORGAN_ENTRIES } from '../src/data/organNamesPt.js';
import { resolveDynamicAnatomyEntry } from '../src/utils/zAnatomyCatalog.js';

function meshNames(file) {
  const glb = readFileSync(new URL(`../public/models/${file}`, import.meta.url));
  const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  return nodes
    .filter((node) => node.mesh !== undefined && !/\.[jtg]$/.test(node.name))
    .map((node) => node.name);
}

const baseName = (name) => name.replace(/\.[lr]$/, '').replace(/^\((.*)\)$/, '$1').trim();
const resolveOrgan = (name) => resolveDynamicAnatomyEntry(name, 'organs');

test('toda estrutura do modelo de órgãos tem entrada em ORGAN_ENTRIES', () => {
  const missing = meshNames('organs.glb')
    .map(baseName)
    .filter((name) => !ORGAN_ENTRIES[name]);
  assert.deepEqual([...new Set(missing)], []);
});

test('nenhum nome de órgão em português sobra com palavras em inglês', () => {
  const english =
    /\b(of|nodes?|gland|duct|bronchus|lobe|segment|left|right|lung|liver|kidney|spleen|thymus|tonsil|penis|testis|taenia|middle|basal)\b/i;
  const mixed = meshNames('organs.glb')
    .map((name) => resolveOrgan(name).names.pt)
    .filter((pt) => english.test(pt) && !/\bbasal\b/i.test(pt));
  assert.deepEqual(mixed, []);
});

test('inclui órgãos linfoides principais no modelo organs.glb', () => {
  const names = new Set(meshNames('organs.glb'));
  for (const required of ['Spleen', 'Left lobe of thymus', 'Right lobe of thymus', 'Palatine tonsil.l', 'Palatine tonsil.r']) {
    assert.ok(names.has(required), `Esperava encontrar ${required} em organs.glb`);
  }
});

test('concordância de gênero, número e latim nos órgãos e linfonodos', () => {
  const tonsil = resolveOrgan('Palatine tonsil.l');
  assert.equal(tonsil.names.pt, 'Tonsila Palatina Esquerda');
  assert.equal(tonsil.names.la, 'Tonsilla palatina sinistra');
  assert.equal(tonsil.region, 'head');

  const axNodes = resolveOrgan('Anterior axillary nodes.r');
  assert.equal(axNodes.names.pt, 'Linfonodos Axilares Anteriores (Peitorais) Direitos');
  assert.equal(axNodes.names.la, 'Nodi axillares pectorales dextri');
  assert.equal(axNodes.region, 'upper_limb');

  const pelvis = resolveOrgan('Renal pelvis.l');
  assert.equal(pelvis.names.pt, 'Pelve Renal Esquerda');
  assert.equal(pelvis.names.la, 'Pelvis renalis sinistra');

  const deferens = resolveOrgan('Ductus deferens.r');
  assert.equal(deferens.names.pt, 'Ducto Deferente Direito');
  assert.equal(deferens.names.la, 'Ductus deferens dexter');

  const popliteal = resolveOrgan('Deep popliteal nodes.l');
  assert.equal(popliteal.names.pt, 'Linfonodos Poplíteos Profundos Esquerdos');
  assert.equal(popliteal.region, 'lower_limb');
});
