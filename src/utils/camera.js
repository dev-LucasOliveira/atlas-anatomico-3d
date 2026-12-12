export const DEFAULT_CAMERA_POS = [0, 1.15, 2.35];
export const DEFAULT_CAMERA_TARGET = [0, 0.96, 0];

export function getPresetCamera(preset) {
  switch (preset) {
    case 'front':
    case 'reset':
      return { position: DEFAULT_CAMERA_POS, target: DEFAULT_CAMERA_TARGET };
    case 'back':
      return { position: [0, 1.15, -2.35], target: DEFAULT_CAMERA_TARGET };
    case 'right':
      return { position: [-2.25, 1.1, 0], target: DEFAULT_CAMERA_TARGET };
    case 'left':
      return { position: [2.25, 1.1, 0], target: DEFAULT_CAMERA_TARGET };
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
