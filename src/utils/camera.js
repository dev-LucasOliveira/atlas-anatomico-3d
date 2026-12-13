import { LAYER_SPACING_X } from './explode.js';

export const DEFAULT_CAMERA_POS = [0, 1.08, 2.88];
export const DEFAULT_CAMERA_TARGET = [0, 0.96, 0];

export const ORGANS_CAMERA_POS = [0, 1.2, 1.62];
export const ORGANS_CAMERA_TARGET = [0, 1.15, 0];

export function isOrgansOnlyView(visibleSystems) {
  return Array.isArray(visibleSystems) && visibleSystems.length === 1 && visibleSystems[0] === 'organs';
}

export function getPresetCamera(preset, { organsOnly = false } = {}) {
  const basePos = organsOnly ? ORGANS_CAMERA_POS : DEFAULT_CAMERA_POS;
  const baseTarget = organsOnly ? ORGANS_CAMERA_TARGET : DEFAULT_CAMERA_TARGET;
  const distZ = basePos[2];
  const sideDist = organsOnly ? 1.56 : 2.78;
  const sideY = organsOnly ? 1.18 : 1.05;

  switch (preset) {
    case 'front':
    case 'reset':
      return { position: [...basePos], target: [...baseTarget] };
    case 'back':
      return { position: [0, basePos[1], -distZ], target: [...baseTarget] };
    case 'right':
      return { position: [-sideDist, sideY, 0], target: [...baseTarget] };
    case 'left':
      return { position: [sideDist, sideY, 0], target: [...baseTarget] };
    default:
      return { position: [...basePos], target: [...baseTarget] };
  }
}

export function getExplodeFramingCamera({
  visibleSystems = [],
  explodeMode = 'none',
  intensity = 0.5,
  viewportAspect = 16 / 9,
} = {}) {
  const organsOnly = isOrgansOnlyView(visibleSystems);

  if (explodeMode === 'none') {
    return getPresetCamera('reset', { organsOnly });
  }

  const clampedIntensity = Math.min(1, Math.max(0, intensity));

  if (explodeMode === 'layers' && visibleSystems.length > 1) {
    const count = visibleSystems.length;
    const totalWidth = (count - 1) * LAYER_SPACING_X * clampedIntensity + 0.68;
    const fovRad = (42 * Math.PI) / 180;
    const aspect = Math.max(viewportAspect || 1, 0.55);
    const halfVFovTan = Math.tan(fovRad * 0.5);
    const halfHFovTan = halfVFovTan * aspect;

    // Distância para caber confortavelmente na largura e altura com folga para TopBar e Dock
    const distForWidth = (totalWidth * 0.58) / halfHFovTan;
    const distForHeight = 3.05;
    const dist = Math.min(Math.max(distForWidth, distForHeight), 6.2);

    return {
      position: [0, 1.06, dist],
      target: [0, 0.94, 0],
    };
  }

  // Separação de 1 sistema
  if (organsOnly) {
    const dist = 1.62 + clampedIntensity * 0.48;
    return {
      position: [0, 1.19, dist],
      target: [0, 1.14, 0],
    };
  }

  const dist = 2.94 + clampedIntensity * 0.52;
  return {
    position: [0, 1.06, dist],
    target: [0, 0.95, 0],
  };
}

export function getStructureCamera(structure) {
  const [tx, ty, tz] = structure.focusTarget;
  const [ox, oy, oz] = structure.cameraOffset ?? [0.35, 0.12, 0.65];
  return {
    target: [tx, ty, tz],
    position: [tx + ox, ty + oy, tz + oz],
  };
}

export function getExplodedStructureCamera(
  structure,
  mode = 'all',
  intensity = 1,
  layerOffsetX = 0,
) {
  const [tx, ty, tz] = structure.focusTarget;
  let ox = 0;
  let oy = 0;
  let oz = 0;

  if (mode === 'layers') {
    ox = layerOffsetX;
  } else if (mode === 'selected') {
    [ox, oy, oz] = structure.explodeSelectedOffset ?? structure.explodeOffset ?? [0, 0, 0];
  } else if (mode === 'all') {
    const [sx, sy, sz] = structure.explodeOffset ?? [0, 0, 0];
    ox = sx * intensity;
    oy = sy * intensity;
    oz = sz * intensity;
  }

  const explodedStructure = {
    ...structure,
    focusTarget: [tx + ox, ty + oy, tz + oz],
  };
  return getStructureCamera(explodedStructure);
}

export function getQuizHintCamera(structure) {
  const [tx, ty, tz] = structure.focusTarget;
  const [ox, oy, oz] = structure.cameraOffset ?? [0.35, 0.12, 0.65];
  return {
    target: [tx, ty, tz],
    position: [tx + ox * 1.45, ty + oy * 1.45, tz + oz * 1.45],
  };
}

export function getLandmarkCamera(landmark, offset = [0, 0, 0]) {
  const [bx, by, bz] = landmark.position;
  const [ox, oy, oz] = offset;
  const lx = bx + ox;
  const ly = by + oy;
  const lz = bz + oz;

  let position;
  if (landmark.dir) {
    const [dx, dy, dz] = landmark.dir;
    const dist = landmark.camDist ?? 0.22;
    const len = Math.hypot(dx, dy + 0.16, dz) || 1;
    position = [
      lx + (dx / len) * dist,
      ly + ((dy + 0.16) / len) * dist,
      lz + (dz / len) * dist,
    ];
  } else {
    position = [lx + (bx >= 0 ? 0.14 : -0.14), ly + 0.05, lz + 0.28];
  }

  return {
    target: [lx, ly, lz],
    position,
  };
}
