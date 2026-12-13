const FLOOR_CLEARANCE = 0.02;
const SYSTEM_SPREAD_XZ = 0.52;
const SYSTEM_SPREAD_Y = 0.34;
const LOCAL_RADIAL_BOOST = 0.06;

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeVec3(x, y, z, fallbackKey) {
  const len = Math.hypot(x, y, z);
  if (len >= 0.01) {
    return [x / len, y / len, z / len];
  }
  const hash = hashString(fallbackKey ?? '');
  const fx = hash % 2 === 0 ? 1 : -1;
  const fy = (hash >> 1) % 2 === 0 ? 0.35 : -0.35;
  const fz = (hash >> 2) % 2 === 0 ? 0.25 : -0.25;
  const flen = Math.hypot(fx, fy, fz) || 1;
  return [fx / flen, fy / flen, fz / flen];
}

/**
 * Calcula offsets de explosão ("Separar sistema" e "Separar peça") para todas
 * as estruturas de uma camada anatômica.
 *
 * - Usa o centro geométrico real da bounding box do sistema (evitando viés por
 *   regiões com muitas peças, como encéfalo ou mãos/pés).
 * - No modo sistema inteiro, o deslocamento é proporcional à posição relativa
 *   ao centro + um pequeno afastamento radial local, garantindo que extremidades
 *   (como os pés) acompanhem a abertura completa sem serem ultrapassadas pelas pernas.
 * - Aplica elevação vertical uniforme para que nenhuma estrutura afunde abaixo do piso.
 */
export function computeSystemExplodeOffsets(entries) {
  const list = Array.from(entries ?? []);
  const result = new Map();
  if (list.length === 0) return result;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const entry of list) {
    const bMin = entry.bounds?.min ?? entry.focusTarget ?? [0, 0, 0];
    const bMax = entry.bounds?.max ?? entry.focusTarget ?? [0, 0, 0];
    if (bMin[0] < minX) minX = bMin[0];
    if (bMin[1] < minY) minY = bMin[1];
    if (bMin[2] < minZ) minZ = bMin[2];
    if (bMax[0] > maxX) maxX = bMax[0];
    if (bMax[1] > maxY) maxY = bMax[1];
    if (bMax[2] > maxZ) maxZ = bMax[2];
  }

  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;

  const rawSystemOffsets = new Map();
  let lowestExplodedY = Infinity;

  for (const entry of list) {
    const [fx, fy, fz] = entry.focusTarget ?? [centerX, centerY, centerZ];
    const bMin = entry.bounds?.min ?? [fx, fy, fz];
    const bMax = entry.bounds?.max ?? [fx, fy, fz];
    const maxDim = Math.max(bMax[0] - bMin[0], bMax[1] - bMin[1], bMax[2] - bMin[2], 0.02);

    const rx = fx - centerX;
    const ry = fy - centerY;
    const rz = fz - centerZ;
    const [dx, dy, dz] = normalizeVec3(rx, ry, rz, entry.id);

    const sx = rx * SYSTEM_SPREAD_XZ + dx * LOCAL_RADIAL_BOOST;
    const sy = ry * SYSTEM_SPREAD_Y + dy * LOCAL_RADIAL_BOOST;
    const sz = rz * SYSTEM_SPREAD_XZ + dz * LOCAL_RADIAL_BOOST;

    const explodedMinY = bMin[1] + sy;
    if (explodedMinY < lowestExplodedY) {
      lowestExplodedY = explodedMinY;
    }

    const selDist = clamp(maxDim * 1.15, 0.14, 0.42);
    const selX = dx * selDist;
    let selY = dy * selDist;
    const selZ = dz * selDist;
    if (bMin[1] + selY < FLOOR_CLEARANCE) {
      selY = Math.max(0, FLOOR_CLEARANCE - bMin[1]);
    }

    rawSystemOffsets.set(entry.id, {
      systemOffset: [sx, sy, sz],
      selectedOffset: [selX, selY, selZ],
    });
  }

  const floorLiftY = lowestExplodedY < FLOOR_CLEARANCE ? FLOOR_CLEARANCE - lowestExplodedY : 0;

  for (const [id, data] of rawSystemOffsets.entries()) {
    const [sx, sy, sz] = data.systemOffset;
    result.set(id, {
      systemOffset: [sx, sy + floorLiftY, sz],
      selectedOffset: data.selectedOffset,
    });
  }

  return result;
}
