export const DEFAULT_CAMERA_POS = [0, 1.08, 2.88];
export const DEFAULT_CAMERA_TARGET = [0, 0.96, 0];

export function getPresetCamera(preset) {
  switch (preset) {
    case 'front':
    case 'reset':
      return { position: DEFAULT_CAMERA_POS, target: DEFAULT_CAMERA_TARGET };
    case 'back':
      return { position: [0, 1.08, -2.88], target: DEFAULT_CAMERA_TARGET };
    case 'right':
      return { position: [-2.78, 1.05, 0], target: DEFAULT_CAMERA_TARGET };
    case 'left':
      return { position: [2.78, 1.05, 0], target: DEFAULT_CAMERA_TARGET };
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

export function getExplodedStructureCamera(structure, mode = 'all') {
  const [tx, ty, tz] = structure.focusTarget;
  const [ox, oy, oz] =
    (mode === 'selected'
      ? (structure.explodeSelectedOffset ?? structure.explodeOffset)
      : structure.explodeOffset) ?? [0, 0, 0];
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
