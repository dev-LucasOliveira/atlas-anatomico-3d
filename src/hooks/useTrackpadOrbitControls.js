import { useEffect } from 'react';
import * as THREE from 'three';

export const WHEEL_GESTURE_GAP_MS = 180;
export const PINCH_DELTA_CLAMP = 60;
export const MOUSE_DELTA_CLAMP = 120;
export const PINCH_ZOOM_SENSITIVITY = 0.0065;
export const MOUSE_ZOOM_SENSITIVITY = 0.0018;
export const TRACKPAD_PAN_SENSITIVITY = 0.0014;

/**
 * Normaliza deltaX/deltaY de eventos wheel para pixels equivalentes.
 */
export function normalizeWheelDeltas(event) {
  const scaleUnit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
  return {
    dx: (event.deltaX || 0) * scaleUnit,
    dy: (event.deltaY || 0) * scaleUnit,
  };
}

/**
 * Classifica um evento wheel como 'trackpad' ou 'mouse'.
 * Critérios:
 * - Presença de deltaX !== 0 (pan 2D ou horizontal de trackpad)
 * - deltaMode === 0 (pixels) com |deltaY| < 48 (scroll contínuo fino)
 * - wheelDeltaY presente e não-múltiplo exato de 120 (macOS / precision touchpad)
 */
export function detectWheelDevice(event) {
  const deltaX = event.deltaX || 0;
  const deltaY = event.deltaY || 0;
  const deltaMode = event.deltaMode ?? 0;
  const wheelDeltaY = event.wheelDeltaY;

  if (deltaX !== 0) return 'trackpad';
  if (deltaMode === 0 && Math.abs(deltaY) < 48) return 'trackpad';
  if (typeof wheelDeltaY === 'number' && wheelDeltaY !== 0 && Math.abs(wheelDeltaY) % 120 !== 0) {
    return 'trackpad';
  }
  return 'mouse';
}

/**
 * Resolve a ação de navegação para um evento wheel mantendo a classificação
 * travada durante toda a sequência do gesto (inércia) até uma pausa > gapMs.
 */
export function resolveWheelAction(event, state, gapMs = WHEEL_GESTURE_GAP_MS) {
  const { dx, dy } = normalizeWheelDeltas(event);
  const now = typeof event.timeStamp === 'number' ? event.timeStamp : Date.now();

  if (event.ctrlKey) {
    state.lastTime = now;
    return { type: 'pinch_zoom', dx, dy };
  }

  if (now - state.lastTime > gapMs || !state.device) {
    state.device = detectWheelDevice(event);
  }
  state.lastTime = now;

  if (state.device === 'trackpad') {
    return { type: 'pan', dx, dy, device: 'trackpad' };
  }

  if (event.shiftKey) {
    return {
      type: 'pan',
      dx: Math.abs(dx) < 1 ? dy : dx,
      dy: 0,
      device: 'mouse',
    };
  }

  return { type: 'mouse_zoom', dx, dy, device: 'mouse' };
}

/**
 * Calcula a nova distância após zoom exponencial suave respeitando os limites.
 */
export function computeZoomDistance({
  currentDistance,
  deltaY,
  isPinch,
  minDistance,
  maxDistance,
}) {
  const clampLimit = isPinch ? PINCH_DELTA_CLAMP : MOUSE_DELTA_CLAMP;
  const sensitivity = isPinch ? PINCH_ZOOM_SENSITIVITY : MOUSE_ZOOM_SENSITIVITY;
  const clampedY = THREE.MathUtils.clamp(deltaY, -clampLimit, clampLimit);
  const zoomFactor = Math.exp(clampedY * sensitivity);
  return THREE.MathUtils.clamp(currentDistance * zoomFactor, minDistance, maxDistance);
}

/**
 * Hook reutilizável para navegação 3D fluida em trackpad (macOS/notebook) e mouse físico:
 * - Bloqueia gestos nativos do navegador (overscroll voltar/avançar e pinch-to-zoom do Safari)
 * - Intercepta wheel na fase de captura para substituir o onMouseWheel explosivo do OrbitControls
 * - Pinça (ctrlKey) -> Zoom exponencial suave com clamp
 * - Trackpad 2 dedos -> Pan livre no plano da tela proporcional à distância
 * - Mouse físico (rodinha) -> Zoom proporcional suave (no cursor ao aproximar)
 * - Cancela animações automáticas de câmera imediatamente via onInteract
 */
export function useTrackpadOrbitControls({
  controlsRef,
  camera,
  gl,
  invalidate,
  minDistance = 0.05,
  maxDistance = 6.5,
  clampTarget,
  onInteract,
  enableKeyboardPan = true,
  zoomToCursor = true,
}) {
  useEffect(() => {
    const domElement = gl?.domElement;
    if (!domElement) return;

    const wheelTarget = domElement.closest('.canvas-touch-area') ?? domElement;

    // Garante bloqueio de gestos nativos (voltar/avançar lateral no macOS)
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const plane = new THREE.Plane();
    const planeNormal = new THREE.Vector3();
    const cursorWorld = new THREE.Vector3();
    const offset = new THREE.Vector3();
    const shift = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const upVec = new THREE.Vector3();

    const gestureState = {
      device: null,
      lastTime: -Infinity,
    };
    let pinchStartDist = null;

    const applyPan = (controls, moveX, moveY) => {
      offset.subVectors(camera.position, controls.target);
      rightVec.setFromMatrixColumn(camera.matrixWorld, 0);
      upVec.setFromMatrixColumn(camera.matrixWorld, 1);

      shift
        .copy(rightVec)
        .multiplyScalar(moveX)
        .addScaledVector(upVec, moveY);

      controls.target.add(shift);
      clampTarget?.(controls.target);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    const handleWheel = (event) => {
      const controls = controlsRef.current;
      if (!controls) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      onInteract?.();

      const action = resolveWheelAction(event, gestureState, WHEEL_GESTURE_GAP_MS);
      offset.subVectors(camera.position, controls.target);
      const curDist = offset.length();

      if (action.type === 'pan') {
        const panScale = curDist * TRACKPAD_PAN_SENSITIVITY;
        const moveX = action.dx * panScale;
        const moveY = -action.dy * panScale;
        applyPan(controls, moveX, moveY);
        return;
      }

      const isPinch = action.type === 'pinch_zoom';
      const nextDist = computeZoomDistance({
        currentDistance: curDist,
        deltaY: action.dy,
        isPinch,
        minDistance,
        maxDistance,
      });
      const ratio = nextDist / (curDist || 1);
      if (Math.abs(ratio - 1) < 1e-4) return;

      if (zoomToCursor && ratio < 1) {
        const rect = domElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

          raycaster.setFromCamera(pointer, camera);
          camera.getWorldDirection(planeNormal);
          plane.setFromNormalAndCoplanarPoint(planeNormal, controls.target);

          if (raycaster.ray.intersectPlane(plane, cursorWorld)) {
            shift.subVectors(cursorWorld, controls.target).multiplyScalar(1 - ratio);
            controls.target.add(shift);
            clampTarget?.(controls.target);
          }
        }
      }

      offset.multiplyScalar(ratio);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    // Safari no macOS envia a pinça como gesturestart/gesturechange em vez de wheel + ctrlKey
    const handleGestureStart = (event) => {
      event.preventDefault();
      const controls = controlsRef.current;
      if (!controls || navigator.maxTouchPoints > 0) return;
      onInteract?.();
      pinchStartDist = camera.position.distanceTo(controls.target);
    };

    const handleGestureChange = (event) => {
      event.preventDefault();
      const controls = controlsRef.current;
      if (!controls || pinchStartDist === null || !(event.scale > 0)) return;
      onInteract?.();
      const nextDist = THREE.MathUtils.clamp(
        pinchStartDist / event.scale,
        minDistance,
        maxDistance,
      );
      offset.subVectors(camera.position, controls.target).setLength(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    const handleGestureEnd = (event) => {
      event.preventDefault();
      pinchStartDist = null;
    };

    const handleKeyDown = (event) => {
      if (!enableKeyboardPan) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return;

      const controls = controlsRef.current;
      if (!controls) return;

      let panX = 0;
      let panY = 0;
      if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') panY = 1;
      else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') panY = -1;
      else if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') panX = -1;
      else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') panX = 1;
      else return;

      event.preventDefault();
      onInteract?.();

      const curDist = camera.position.distanceTo(controls.target);
      const step = Math.max(curDist * 0.08, 0.015);
      applyPan(controls, panX * step, panY * step);
    };

    wheelTarget.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    wheelTarget.addEventListener('gesturestart', handleGestureStart, { passive: false, capture: true });
    wheelTarget.addEventListener('gesturechange', handleGestureChange, { passive: false, capture: true });
    wheelTarget.addEventListener('gestureend', handleGestureEnd, { passive: false, capture: true });
    if (enableKeyboardPan) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      wheelTarget.removeEventListener('wheel', handleWheel, { capture: true });
      wheelTarget.removeEventListener('gesturestart', handleGestureStart, { capture: true });
      wheelTarget.removeEventListener('gesturechange', handleGestureChange, { capture: true });
      wheelTarget.removeEventListener('gestureend', handleGestureEnd, { capture: true });
      if (enableKeyboardPan) {
        window.removeEventListener('keydown', handleKeyDown);
      }
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [
    camera,
    clampTarget,
    controlsRef,
    enableKeyboardPan,
    gl,
    invalidate,
    maxDistance,
    minDistance,
    onInteract,
    zoomToCursor,
  ]);
}
