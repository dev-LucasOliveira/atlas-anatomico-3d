import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getLabSpecimenById,
  LAB_REGIONS,
  LAB_SPECIMENS,
  labPinToCatalogEntry,
  labSpecimenToCatalogEntry,
  searchLabSpecimens,
} from '../src/data/labSpecimens.js';

test('LAB_SPECIMENS possui as duas peças iniciais com todos os campos obrigatórios', () => {
  assert.ok(LAB_SPECIMENS.length >= 2);

  const validRegions = new Set(LAB_REGIONS.filter((r) => r.id !== 'all').map((r) => r.id));

  for (const specimen of LAB_SPECIMENS) {
    assert.ok(specimen.id, 'id obrigatório');
    assert.ok(specimen.title?.pt, `title.pt obrigatório em ${specimen.id}`);
    assert.ok(specimen.subtitle, `subtitle obrigatório em ${specimen.id}`);
    assert.ok(validRegions.has(specimen.region), `região válida em ${specimen.id}`);
    assert.ok(specimen.type, `type obrigatório em ${specimen.id}`);
    assert.ok(specimen.modelPath?.endsWith('.glb'), `modelPath .glb obrigatório em ${specimen.id}`);
    assert.ok(Array.isArray(specimen.tags) && specimen.tags.length > 0, `tags em ${specimen.id}`);
    assert.ok(Array.isArray(specimen.defaultCamera?.position), `defaultCamera.position em ${specimen.id}`);
    assert.ok(Array.isArray(specimen.defaultCamera?.target), `defaultCamera.target em ${specimen.id}`);
    assert.ok(specimen.credits?.author && specimen.credits?.license, `credits em ${specimen.id}`);
    assert.ok(Array.isArray(specimen.pins) && specimen.pins.length > 0, `pins em ${specimen.id}`);
  }
});

test('busca inteligente encontra peça por nome de pin interno (seio frontal e sulco calcarino)', () => {
  const frontalResults = searchLabSpecimens(LAB_SPECIMENS, { query: 'seio frontal' });
  assert.equal(frontalResults.length, 1);
  assert.equal(frontalResults[0].specimen.id, 'head_sagittal');
  assert.ok(frontalResults[0].matchedPins.some((pin) => pin.id === 'sec:head:frontal_sinus'));

  const calcarineResults = searchLabSpecimens(LAB_SPECIMENS, { query: 'sulco calcarino' });
  assert.equal(calcarineResults.length, 1);
  assert.equal(calcarineResults[0].specimen.id, 'brain_midsagittal');
  assert.ok(calcarineResults[0].matchedPins.some((pin) => pin.id === 'sec:brain:calcarine'));
});

test('busca inteligente ignora acentos e filtra por região', () => {
  const accentless = searchLabSpecimens(LAB_SPECIMENS, { query: 'encefalo' });
  assert.ok(accentless.some((r) => r.specimen.id === 'brain_midsagittal'));

  const neuroOnly = searchLabSpecimens(LAB_SPECIMENS, { region: 'neuro' });
  assert.equal(neuroOnly.length, 1);
  assert.equal(neuroOnly[0].specimen.id, 'brain_midsagittal');

  const thoraxOnly = searchLabSpecimens(LAB_SPECIMENS, { region: 'thorax_heart' });
  assert.equal(thoraxOnly.length, 0);
});

test('conversão de pin e peça para entrada de catálogo do Tutor IA funciona', () => {
  const brain = getLabSpecimenById('brain_midsagittal');
  assert.ok(brain);

  const pinEntry = labPinToCatalogEntry(brain, brain.pins[0]);
  assert.equal(pinEntry.id, brain.pins[0].id);
  assert.equal(pinEntry.names.pt, brain.pins[0].names.pt);
  assert.equal(pinEntry.sectionPieceId, 'brain_midsagittal');

  const specimenEntry = labSpecimenToCatalogEntry(brain);
  assert.equal(specimenEntry.id, 'lab-specimen:brain_midsagittal');
  assert.equal(specimenEntry.names.pt, brain.title.pt);
});
