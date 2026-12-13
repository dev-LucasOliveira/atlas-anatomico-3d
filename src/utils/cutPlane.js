import * as THREE from 'three';

export const CUT_AXES = ['x', 'z', 'y'];

export const DEFAULT_CUT_BOUNDS = {
  x: [-0.36, 0.36],
  y: [0.0, 1.78],
  z: [-0.18, 0.18],
};

export const INITIAL_CUT_STATE = {
  enabled: false,
  axis: 'x',
  position: 0,
  inverted: false,
  showGuide: false,
  presetId: null,
};

export const CUT_PRESETS = [
  {
    id: 'head_nasal',
    axis: 'x',
    position: 0,
    inverted: false,
    systems: ['skeletal', 'organs', 'nervous'],
    hiddenIds: ['Nasal septal cartilage', 'Vomer'],
    range: [-0.11, 0.11],
    camera: {
      position: [0.38, 1.59, 0.04],
      target: [0, 1.59, 0.02],
    },
    featuredIds: [
      'Sinus of frontal bone',
      'Sinus of sphenoid bone',
      'Inferior nasal concha bone.r',
      'Ethmoid bone',
      'Mucosa of nasal cavity',
      'Nasopharynx',
      'Soft palate',
      'Tongue',
      'Corpus callosum',
      'Third ventricle',
      'Midbrain.r',
      'Pons.r',
      'Fourth ventricle',
      'Medulla oblongata.r',
      'Atlas (C1)',
      'Axis (C2)',
    ],
  },
  {
    id: 'brain_sagittal',
    axis: 'x',
    position: 0,
    inverted: false,
    systems: ['nervous'],
    hiddenIds: [],
    range: [-0.09, 0.09],
    camera: {
      position: [0.32, 1.63, 0.02],
      target: [0, 1.62, -0.01],
    },
    featuredIds: [
      'Corpus callosum',
      'Third ventricle',
      'Aqueduct of midbrain',
      'Midbrain.r',
      'Pons.r',
      'Fourth ventricle',
      'Medulla oblongata.r',
      'Tonsil of cerebellum.r',
    ],
  },
  {
    id: 'heart_coronal',
    axis: 'z',
    position: 0.032,
    inverted: false,
    systems: ['vascular'],
    hiddenIds: [],
    range: [-0.05, 0.09],
    camera: {
      position: [0.03, 1.29, 0.34],
      target: [0.02, 1.28, 0.02],
    },
    featuredIds: [
      'Right atrium',
      'Left atrium',
      'Right ventricle',
      'Left ventricle',
      'Septal leaflet of right atrioventricular valve',
      'Posterior leaflet of left atrioventricular valve',
      'Anterior semilunar leaflet of pulmonary valve',
      'Inferior papillary muscle of left ventricle',
    ],
  },
  {
    id: 'lungs_coronal',
    axis: 'z',
    position: 0.01,
    inverted: false,
    systems: ['organs'],
    hiddenIds: [],
    range: [-0.1, 0.1],
    camera: {
      position: [0, 1.37, 0.58],
      target: [0, 1.35, 0],
    },
    featuredIds: [
      'Trachea',
      'Right main bronchus',
      'Left main bronchus',
      'Right superior lobar bronchus',
      'Middle lobar bronchus.r',
      'Right inferior lobar bronchus',
      'Left superior lobar bronchus',
      'Left inferior lobar bronchus',
    ],
  },
];

export function getCutPresetById(presetId) {
  return CUT_PRESETS.find((preset) => preset.id === presetId) ?? null;
}

export function getCutRange(axis, selectedStructure, presetId) {
  const preset = getCutPresetById(presetId);
  if (preset && preset.axis === axis && preset.range) {
    return preset.range;
  }

  if (selectedStructure?.bounds?.min && selectedStructure?.bounds?.max) {
    const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    const pad = 0.025;
    const min = selectedStructure.bounds.min[idx] - pad;
    const max = selectedStructure.bounds.max[idx] + pad;
    if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
      return [min, max];
    }
  }

  return DEFAULT_CUT_BOUNDS[axis] ?? DEFAULT_CUT_BOUNDS.x;
}

export function getDefaultCutPosition(axis, selectedStructure) {
  if (selectedStructure?.focusTarget) {
    const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    const value = selectedStructure.focusTarget[idx];
    if (Number.isFinite(value)) return value;
  }
  if (axis === 'y') return 1.25;
  return 0;
}

export function updateThreeClipPlane(plane, cutState) {
  if (!plane || !cutState) return;
  const sign = cutState.inverted ? 1 : -1;
  const pos = cutState.position ?? 0;

  if (cutState.axis === 'x') {
    plane.normal.set(sign, 0, 0);
  } else if (cutState.axis === 'y') {
    plane.normal.set(0, sign, 0);
  } else {
    plane.normal.set(0, 0, sign);
  }
  plane.constant = -sign * pos;
}

export function isPointClipped(point, clipPlane) {
  if (!clipPlane || !point) return false;
  return clipPlane.distanceToPoint(point) < -1e-4;
}

export function createClipPlane(cutState) {
  const plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  updateThreeClipPlane(plane, cutState);
  return plane;
}
