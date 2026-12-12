export const DEFAULT_CAMERA_POS = [0, 1.05, 2.65];
export const DEFAULT_CAMERA_TARGET = [0, 0.9, 0];

export function getPresetCamera(preset) {
  switch (preset) {
    case 'front':
    case 'reset':
      return { position: DEFAULT_CAMERA_POS, target: DEFAULT_CAMERA_TARGET };
    case 'back':
      return { position: [0, 1.05, -2.65], target: DEFAULT_CAMERA_TARGET };
    case 'right':
      return { position: [-2.55, 1.02, 0], target: DEFAULT_CAMERA_TARGET };
    case 'left':
      return { position: [2.55, 1.02, 0], target: DEFAULT_CAMERA_TARGET };
  }
}

export function getStructureCamera(structure) {
  const [tx, ty, tz] = structure.focusTarget;
  const [ox, oy, oz] = structure.cameraOffset ?? [0.35, 0.12, 0.65];
  return {
    target: [tx, ty, tz],
    position: [tx + ox, ty + oy, tz + oz],
  };
}

export function getExplodedStructureCamera(structure) {
  const [tx, ty, tz] = structure.focusTarget;
  const [ox, oy, oz] = structure.explodeOffset ?? [0, 0, 0];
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
    position: [tx + (ox * 1.45), ty + (oy * 1.45), tz + (oz * 1.45)],
  };
}
