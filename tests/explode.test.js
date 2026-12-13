import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getExplodeFramingCamera,
  getPresetCamera,
  ORGANS_CAMERA_POS,
  ORGANS_CAMERA_TARGET,
} from '../src/utils/camera.js';
import {
  computeMultiSystemOffsets,
  computeSystemExplodeOffsets,
} from '../src/utils/explode.js';

function makeBodyEntries() {
  const entries = [];
  // Simula grande concentração de peças na cabeça (como o sistema nervoso)
  for (let i = 0; i < 40; i++) {
    const x = ((i % 5) - 2) * 0.02;
    entries.push({
      id: `brain_${i}`,
      focusTarget: [x, 1.62, 0],
      bounds: { min: [x - 0.03, 1.55, -0.03], max: [x + 0.03, 1.7, 0.03] },
    });
  }
  // Perna comprida (fêmur / nervo tibial)
  entries.push({
    id: 'leg_long.l',
    focusTarget: [0.1, 0.52, 0],
    bounds: { min: [0.07, 0.2, -0.03], max: [0.13, 0.85, 0.03] },
  });
  entries.push({
    id: 'leg_long.r',
    focusTarget: [-0.1, 0.52, 0],
    bounds: { min: [-0.13, 0.2, -0.03], max: [-0.07, 0.85, 0.03] },
  });
  // Pés pequenos na base (y ≈ 0.02)
  entries.push({
    id: 'foot_small.l',
    focusTarget: [0.11, 0.04, 0.06],
    bounds: { min: [0.08, 0.01, 0.02], max: [0.14, 0.07, 0.1] },
  });
  entries.push({
    id: 'foot_small.r',
    focusTarget: [-0.11, 0.04, 0.06],
    bounds: { min: [-0.14, 0.01, 0.02], max: [-0.08, 0.07, 0.1] },
  });
  return entries;
}

test('nenhuma estrutura afunda abaixo do chão ao separar sistema ou peça', () => {
  const entries = makeBodyEntries();
  const offsets = computeSystemExplodeOffsets(entries);

  for (const entry of entries) {
    const { systemOffset, selectedOffset } = offsets.get(entry.id);
    assert.ok(
      entry.bounds.min[1] + systemOffset[1] >= 0.0199,
      `${entry.id} afundou no chão no modo sistema`,
    );
    assert.ok(
      entry.bounds.min[1] + selectedOffset[1] >= 0.0199,
      `${entry.id} afundou no chão no modo peça`,
    );
  }
});

test('pés acompanham a abertura sem serem ultrapassados pela perna longa', () => {
  const entries = makeBodyEntries();
  const offsets = computeSystemExplodeOffsets(entries);

  const leg = entries.find((e) => e.id === 'leg_long.l');
  const foot = entries.find((e) => e.id === 'foot_small.l');
  const legOff = offsets.get(leg.id).systemOffset;
  const footOff = offsets.get(foot.id).systemOffset;

  const legFinalY = leg.focusTarget[1] + legOff[1];
  const footFinalY = foot.focusTarget[1] + footOff[1];

  // O pé continua abaixo da perna e acompanha a abertura lateral
  assert.ok(footFinalY < legFinalY, 'pé deve continuar abaixo da perna após desmembrar');
  assert.ok(footOff[0] > 0.04, 'pé esquerdo deve abrir lateralmente para fora');
});

test('abertura lateral dos pés é simétrica mesmo com muitas peças na cabeça', () => {
  const entries = makeBodyEntries();
  const offsets = computeSystemExplodeOffsets(entries);

  const leftOff = offsets.get('foot_small.l').systemOffset;
  const rightOff = offsets.get('foot_small.r').systemOffset;

  assert.ok(Math.abs(leftOff[0] + rightOff[0]) < 0.001, 'abertura X dos pés deve ser simétrica');
  assert.ok(Math.abs(leftOff[1] - rightOff[1]) < 0.001, 'altura Y dos pés deve ser igual');
});

test('cabeça respeita limite vertical máximo para não cruzar a barra superior', () => {
  const entries = makeBodyEntries();
  const maxOriginalY = Math.max(...entries.map((e) => e.bounds.max[1]));
  const offsets = computeSystemExplodeOffsets(entries, { system: 'skeletal' });

  for (const entry of entries) {
    const { systemOffset } = offsets.get(entry.id);
    assert.ok(
      entry.bounds.max[1] + systemOffset[1] <= maxOriginalY + 0.0801,
      `${entry.id} subiu além do limite superior seguro`,
    );
  }
});

test('músculos têm separação mais contida e organizada que ossos', () => {
  const entries = makeBodyEntries();
  const boneOffsets = computeSystemExplodeOffsets(entries, { system: 'skeletal' });
  const muscleOffsets = computeSystemExplodeOffsets(entries, { system: 'muscular' });

  const boneLegX = Math.abs(boneOffsets.get('leg_long.l').systemOffset[0]);
  const muscleLegX = Math.abs(muscleOffsets.get('leg_long.l').systemOffset[0]);

  assert.ok(
    muscleLegX < boneLegX,
    'deslocamento lateral dos músculos deve ser menor que o dos ossos',
  );
});

test('modo camadas separa múltiplos sistemas lado a lado simetricamente no eixo X', () => {
  const offsets = computeMultiSystemOffsets(['skeletal', 'muscular', 'vascular'], 0.5);
  assert.ok(offsets.skeletal < 0, 'primeiro sistema vai para esquerda');
  assert.equal(offsets.muscular, 0, 'sistema central permanece no eixo X = 0');
  assert.ok(offsets.vascular > 0, 'último sistema vai para direita');
  assert.ok(
    Math.abs(offsets.skeletal + offsets.vascular) < 1e-9,
    'deslocamento lateral entre sistemas deve ser simétrico',
  );
});

test('enquadramento de órgãos centraliza o tronco e auto-enquadramento recua câmera', () => {
  const organsCam = getPresetCamera('front', { organsOnly: true });
  assert.deepEqual(organsCam.position, ORGANS_CAMERA_POS);
  assert.deepEqual(organsCam.target, ORGANS_CAMERA_TARGET);

  const layersCam = getExplodeFramingCamera({
    visibleSystems: ['skeletal', 'muscular', 'vascular', 'organs'],
    explodeMode: 'layers',
    intensity: 0.5,
    viewportAspect: 16 / 9,
  });
  assert.ok(layersCam.position[2] >= 3.05, 'câmera deve recuar ao separar múltiplas camadas');
});
