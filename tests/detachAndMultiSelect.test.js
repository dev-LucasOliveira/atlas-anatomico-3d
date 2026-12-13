import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAiTutorContext } from '../src/utils/aiTutorContext.js';
import { computeCombinedBounds, computeDetachWorldOffset } from '../src/utils/explode.js';

const BODY_BOX = {
  min: [-0.26, 0.02, -0.14],
  max: [0.26, 1.78, 0.14],
};

test('computeDetachWorldOffset extrai peça lateral completamente para fora da borda do corpo', () => {
  // Peça no lado esquerdo do corpo (+X)
  const leftArmBox = {
    min: [0.12, 1.0, -0.05],
    max: [0.22, 1.35, 0.05],
  };
  const [oxL, oyL] = computeDetachWorldOffset({
    bodyBox: BODY_BOX,
    selectionBox: leftArmBox,
    isPosterior: false,
  });
  assert.equal(oyL, 0);
  // A borda interna da peça deslocada deve ultrapassar bodyBox.max[0]
  assert.ok(
    leftArmBox.min[0] + oxL > BODY_BOX.max[0],
    `Peça lateral +X deve sair do corpo (minX deslocado=${leftArmBox.min[0] + oxL}, bodyMaxX=${BODY_BOX.max[0]})`,
  );

  // Peça no lado direito do corpo (-X)
  const rightRibBox = {
    min: [-0.18, 1.15, -0.06],
    max: [-0.08, 1.25, 0.06],
  };
  const [oxR] = computeDetachWorldOffset({
    bodyBox: BODY_BOX,
    selectionBox: rightRibBox,
    isPosterior: false,
  });
  assert.ok(
    rightRibBox.max[0] + oxR < BODY_BOX.min[0],
    `Peça lateral -X deve sair do corpo (maxX deslocado=${rightRibBox.max[0] + oxR}, bodyMinX=${BODY_BOX.min[0]})`,
  );
});

test('computeDetachWorldOffset extrai peças da linha média para frente (+Z) ou trás (-Z) além do volume', () => {
  // Esterno / coração (linha média anterior)
  const sternumBox = {
    min: [-0.03, 1.15, 0.02],
    max: [0.03, 1.35, 0.09],
  };
  const [oxAnt, , ozAnt] = computeDetachWorldOffset({
    bodyBox: BODY_BOX,
    selectionBox: sternumBox,
    isPosterior: false,
  });
  assert.ok(sternumBox.min[2] + ozAnt > BODY_BOX.max[2], 'Linha média anterior deve sair em +Z');
  assert.ok(Math.abs(oxAnt) >= 0.07, 'Deve incluir leve componente lateral para não bloquear câmera');

  // Vértebra / sacro (linha média posterior)
  const vertebraBox = {
    min: [-0.03, 1.1, -0.09],
    max: [0.03, 1.16, -0.03],
  };
  const [, , ozPost] = computeDetachWorldOffset({
    bodyBox: BODY_BOX,
    selectionBox: vertebraBox,
    isPosterior: true,
  });
  assert.ok(vertebraBox.max[2] + ozPost < BODY_BOX.min[2], 'Linha média posterior deve sair em -Z');
});

test('computeCombinedBounds calcula união de múltiplas peças para extração em grupo coesa', () => {
  const group = [
    { bounds: { min: [0.08, 0.8, -0.05], max: [0.16, 1.0, 0.04] } },
    { bounds: { min: [0.14, 0.95, -0.03], max: [0.24, 1.2, 0.06] } },
  ];
  const combined = computeCombinedBounds(group);
  assert.deepEqual(combined, {
    min: [0.08, 0.8, -0.05],
    max: [0.24, 1.2, 0.06],
  });

  const [ox] = computeDetachWorldOffset({
    bodyBox: BODY_BOX,
    selectionBox: combined,
  });
  // Aplicando o mesmo offset a todas as peças, até a mais interna sai totalmente do corpo
  assert.ok(combined.min[0] + ox > BODY_BOX.max[0]);
});

test('buildAiTutorContext inclui nomes do conjunto quando há múltiplas peças selecionadas', () => {
  const s1 = { id: 'a', names: { pt: 'Fêmur esquerdo', en: 'Left femur', la: 'Femur' }, system: 'skeletal', region: 'lower_limb' };
  const s2 = { id: 'b', names: { pt: 'Patela esquerda', en: 'Left patella', la: 'Patella' }, system: 'skeletal', region: 'lower_limb' };
  const ctx = buildAiTutorContext(s1, 'pt', { selectedStructures: [s1, s2] });
  assert.deepEqual(ctx.selectedStructures, ['Fêmur esquerdo', 'Patela esquerda']);
});
