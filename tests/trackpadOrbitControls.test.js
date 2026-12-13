import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeZoomDistance,
  detectWheelDevice,
  resolveWheelAction,
  WHEEL_GESTURE_GAP_MS,
} from '../src/hooks/useTrackpadOrbitControls.js';

test('detectWheelDevice identifica trackpad (deltaX, deltaY fino ou wheelDeltaY fracionado) vs mouse físico', () => {
  // Trackpad: deslize 2D com deltaX
  assert.equal(detectWheelDevice({ deltaX: 4, deltaY: 12, deltaMode: 0 }), 'trackpad');
  // Trackpad: deslize vertical fino (< 48px em deltaMode 0)
  assert.equal(detectWheelDevice({ deltaX: 0, deltaY: 18, deltaMode: 0 }), 'trackpad');
  // Trackpad macOS / precision touchpad: wheelDeltaY não-múltiplo de 120
  assert.equal(
    detectWheelDevice({ deltaX: 0, deltaY: 64, deltaMode: 0, wheelDeltaY: -96 }),
    'trackpad',
  );

  // Mouse físico: rodinha discreta (100px / 120 wheelDeltaY)
  assert.equal(
    detectWheelDevice({ deltaX: 0, deltaY: 100, deltaMode: 0, wheelDeltaY: -120 }),
    'mouse',
  );
  // Mouse físico em Firefox (deltaMode = 1 / linhas)
  assert.equal(detectWheelDevice({ deltaX: 0, deltaY: 3, deltaMode: 1 }), 'mouse');
});

test('resolveWheelAction trava a classificação durante a inércia (~180ms) e prioriza pinça (ctrlKey)', () => {
  const state = { device: null, lastTime: -Infinity };

  // Início de gesto no trackpad (pan)
  const first = resolveWheelAction(
    { deltaX: 3, deltaY: 10, deltaMode: 0, ctrlKey: false, shiftKey: false, timeStamp: 1000 },
    state,
  );
  assert.equal(first.type, 'pan');
  assert.equal(state.device, 'trackpad');

  // Evento seguinte dentro da janela de 180ms, mesmo com deltaY grande e deltaX=0 -> mantém pan
  const inertia = resolveWheelAction(
    {
      deltaX: 0,
      deltaY: 80,
      deltaMode: 0,
      wheelDeltaY: -120,
      ctrlKey: false,
      shiftKey: false,
      timeStamp: 1080,
    },
    state,
  );
  assert.equal(inertia.type, 'pan');

  // Pinça (ctrlKey) sempre dispara zoom independente do dispositivo travado
  const pinch = resolveWheelAction(
    { deltaX: 0, deltaY: -12, deltaMode: 0, ctrlKey: true, shiftKey: false, timeStamp: 1120 },
    state,
  );
  assert.equal(pinch.type, 'pinch_zoom');

  // Após pausa > 180ms, mouse físico é classificado como mouse_zoom
  const afterGap = resolveWheelAction(
    {
      deltaX: 0,
      deltaY: 100,
      deltaMode: 0,
      wheelDeltaY: -120,
      ctrlKey: false,
      shiftKey: false,
      timeStamp: 1120 + WHEEL_GESTURE_GAP_MS + 50,
    },
    state,
  );
  assert.equal(afterGap.type, 'mouse_zoom');
  assert.equal(state.device, 'mouse');
});

test('computeZoomDistance aplica clamp na pinça e respeita minDistance/maxDistance', () => {
  // Pinça com deltaY extremo (+500) deve produzir o mesmo resultado de +60 (clamp)
  const hugePinch = computeZoomDistance({
    currentDistance: 2.0,
    deltaY: 500,
    isPinch: true,
    minDistance: 0.05,
    maxDistance: 6.5,
  });
  const clampedPinch = computeZoomDistance({
    currentDistance: 2.0,
    deltaY: 60,
    isPinch: true,
    minDistance: 0.05,
    maxDistance: 6.5,
  });
  assert.equal(hugePinch, clampedPinch);
  assert.ok(hugePinch < 3.2, `Pinça não deve explodir (esperado < 3.2, obtido ${hugePinch})`);

  // Respeita minDistance e maxDistance
  const tooClose = computeZoomDistance({
    currentDistance: 0.06,
    deltaY: -60,
    isPinch: true,
    minDistance: 0.05,
    maxDistance: 6.5,
  });
  assert.equal(tooClose, 0.05);

  const tooFar = computeZoomDistance({
    currentDistance: 6.4,
    deltaY: 120,
    isPinch: false,
    minDistance: 0.05,
    maxDistance: 6.5,
  });
  assert.equal(tooFar, 6.5);
});
