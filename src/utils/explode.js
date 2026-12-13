const FLOOR_CLEARANCE = 0.025;
const MAX_HEAD_EXTRA_Y = 0.08;
export const LAYER_SPACING_X = 0.72;
export const DEFAULT_EXPLODE_INTENSITY = 0.5;

export const DEFAULT_BODY_BOUNDS = {
  min: [-0.26, 0.02, -0.14],
  max: [0.26, 1.78, 0.14],
};

/**
 * Calcula a caixa delimitadora (min/max) que engloba uma lista de estruturas.
 */
export function computeCombinedBounds(entries) {
  const list = Array.from(entries ?? []).filter(Boolean);
  if (list.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const entry of list) {
    const bMin = entry.bounds?.min ?? entry.focusTarget;
    const bMax = entry.bounds?.max ?? entry.focusTarget;
    if (!Array.isArray(bMin) || !Array.isArray(bMax)) continue;
    if (bMin[0] < minX) minX = bMin[0];
    if (bMin[1] < minY) minY = bMin[1];
    if (bMin[2] < minZ) minZ = bMin[2];
    if (bMax[0] > maxX) maxX = bMax[0];
    if (bMax[1] > maxY) maxY = bMax[1];
    if (bMax[2] > maxZ) maxZ = bMax[2];
  }

  if (!Number.isFinite(minX)) return null;
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
  };
}

/**
 * Calcula o vetor de deslocamento em World Space para extrair completamente
 * uma peça (ou grupo de peças juntas) para fora do volume do corpo.
 *
 * - Lateral (|dx| > 8% da largura do corpo): puxa lateralmente para esse mesmo lado
 *   ultrapassando a borda externa do bodyBox + metade da largura da seleção + margem visual (~18%).
 * - Linha média: puxa para frente (+Z) ou para trás (-Z, se posterior) ultrapassando
 *   a profundidade do bodyBox + margem visual, com leve componente lateral para não
 *   ficar colada na linha de visão da câmera.
 */
export function computeDetachWorldOffset({ bodyBox, selectionBox, isPosterior = false } = {}) {
  const body = bodyBox?.min && bodyBox?.max ? bodyBox : DEFAULT_BODY_BOUNDS;
  if (!selectionBox?.min || !selectionBox?.max) return [0, 0, 0];

  const bodyMinX = body.min[0];
  const bodyMaxX = body.max[0];
  const bodyMinZ = body.min[2];
  const bodyMaxZ = body.max[2];
  const bodyCenterX = (bodyMinX + bodyMaxX) * 0.5;
  const bodyCenterZ = (bodyMinZ + bodyMaxZ) * 0.5;
  const bodyWidth = Math.max(bodyMaxX - bodyMinX, 0.36);
  const bodyDepth = Math.max(bodyMaxZ - bodyMinZ, 0.18);

  const selMinX = selectionBox.min[0];
  const selMaxX = selectionBox.max[0];
  const selMinZ = selectionBox.min[2];
  const selMaxZ = selectionBox.max[2];
  const selCenterX = (selMinX + selMaxX) * 0.5;
  const selCenterZ = (selMinZ + selMaxZ) * 0.5;
  const selHalfW = Math.max((selMaxX - selMinX) * 0.5, 0.015);
  const selHalfD = Math.max((selMaxZ - selMinZ) * 0.5, 0.015);

  const marginX = Math.max(bodyWidth * 0.18, 0.08);
  const marginZ = Math.max(bodyDepth * 0.25, 0.08);

  const dx = selCenterX - bodyCenterX;
  const lateralThreshold = 0.08 * bodyWidth;

  if (Math.abs(dx) > lateralThreshold) {
    const signX = dx >= 0 ? 1 : -1;
    const distToEdge =
      signX > 0 ? Math.max(0, bodyMaxX - selCenterX) : Math.max(0, selCenterX - bodyMinX);
    const clearance = distToEdge + selHalfW + marginX;
    const slightZ = isPosterior ? -0.04 : 0.04;
    return [signX * clearance, 0, slightZ];
  }

  // Estrutura(s) na linha média: extrai em Z (frente ou trás) + leve deslocamento lateral
  const pullPosterior = isPosterior || selCenterZ < bodyCenterZ - bodyDepth * 0.12;
  const distToZEdge = pullPosterior
    ? Math.max(0, selCenterZ - bodyMinZ)
    : Math.max(0, bodyMaxZ - selCenterZ);
  const clearanceZ = distToZEdge + selHalfD + marginZ;
  const sideSign = dx < -0.004 ? -1 : 1;
  const diagX = sideSign * Math.max(bodyWidth * 0.16, 0.07);

  return [diagX, 0, pullPosterior ? -clearanceZ : clearanceZ];
}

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

function inferRegion(entry, centerX, minY, spanY) {
  if (
    entry.region === 'head' ||
    entry.region === 'trunk' ||
    entry.region === 'upper_limb' ||
    entry.region === 'lower_limb'
  ) {
    return entry.region;
  }

  const [fx, fy] = entry.focusTarget ?? [centerX, minY + spanY * 0.5, 0];
  const yNorm = (fy - minY) / Math.max(spanY, 0.2);

  if (yNorm >= 0.84) return 'head';
  if (yNorm <= 0.48) return 'lower_limb';
  if (Math.abs(fx - centerX) >= 0.14 && yNorm >= 0.45) return 'upper_limb';
  return 'trunk';
}

function resolveSideSign(entry, fx, centerX) {
  const dx = fx - centerX;
  if (Math.abs(dx) > 0.012) return dx > 0 ? 1 : -1;
  if (typeof entry.id === 'string') {
    if (entry.id.endsWith('.l')) return 1;
    if (entry.id.endsWith('.r')) return -1;
  }
  return 0;
}

/**
 * Calcula o deslocamento horizontal (eixo X) de cada sistema quando múltiplos
 * sistemas estão visíveis simultaneamente (modo Camadas).
 */
export function computeMultiSystemOffsets(visibleSystems, intensity = 1) {
  const list = Array.isArray(visibleSystems) ? visibleSystems : [];
  const result = {};
  const count = list.length;
  if (count <= 1) {
    for (const sys of list) result[sys] = 0;
    return result;
  }

  const clampedIntensity = clamp(intensity, 0, 1);
  const centerIdx = (count - 1) * 0.5;
  for (let i = 0; i < count; i++) {
    result[list[i]] = (i - centerIdx) * LAYER_SPACING_X * clampedIntensity;
  }
  return result;
}

/**
 * Calcula offsets de separação anatômica controlada ("Separar peças" e "Separar peça")
 * para todas as estruturas de uma camada anatômica.
 *
 * - Agrupa e suaviza o deslocamento por regiões (Cabeça, Tronco, Membros Superiores e Inferiores).
 * - Prioriza abertura horizontal no eixo X e limita o eixo Y para a cabeça nunca cruzar
 *   a barra superior nem os pés atravessarem o anel do chão.
 * - Nos Músculos, usa fatores menores e mais coesos para evitar dispersão caótica.
 */
export function computeSystemExplodeOffsets(entries, options = {}) {
  const list = Array.from(entries ?? []);
  const result = new Map();
  if (list.length === 0) return result;

  const system = options.system ?? list[0]?.system ?? 'skeletal';
  const isMuscular = system === 'muscular';
  const isOrgans = system === 'organs';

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
  const spanY = Math.max(maxY - minY, 0.2);
  const maxAllowedTopY = maxY + MAX_HEAD_EXTRA_Y;

  // Calcula o centro geométrico de cada região anatômica para separação coesa
  const regionBounds = new Map();
  const entryRegions = new Map();
  for (const entry of list) {
    const region = inferRegion(entry, centerX, minY, spanY);
    entryRegions.set(entry.id, region);
    const [fx, fy, fz] = entry.focusTarget ?? [centerX, centerY, centerZ];
    let rb = regionBounds.get(region);
    if (!rb) {
      rb = {
        minX: fx,
        maxX: fx,
        minY: fy,
        maxY: fy,
        minZ: fz,
        maxZ: fz,
      };
      regionBounds.set(region, rb);
    } else {
      if (fx < rb.minX) rb.minX = fx;
      if (fx > rb.maxX) rb.maxX = fx;
      if (fy < rb.minY) rb.minY = fy;
      if (fy > rb.maxY) rb.maxY = fy;
      if (fz < rb.minZ) rb.minZ = fz;
      if (fz > rb.maxZ) rb.maxZ = fz;
    }
  }

  const regionCenters = new Map();
  for (const [region, rb] of regionBounds.entries()) {
    regionCenters.set(region, [
      (rb.minX + rb.maxX) * 0.5,
      (rb.minY + rb.maxY) * 0.5,
      (rb.minZ + rb.maxZ) * 0.5,
    ]);
  }

  // Fatores de escala: músculos ficam mais coesos e organizados
  const regionalScale = isMuscular ? 0.68 : isOrgans ? 0.72 : 1.0;
  const localScale = isMuscular ? 0.42 : isOrgans ? 0.68 : 0.85;

  for (const entry of list) {
    const [fx, fy, fz] = entry.focusTarget ?? [centerX, centerY, centerZ];
    const bMin = entry.bounds?.min ?? [fx, fy, fz];
    const bMax = entry.bounds?.max ?? [fx, fy, fz];
    const maxDim = Math.max(bMax[0] - bMin[0], bMax[1] - bMin[1], bMax[2] - bMin[2], 0.02);

    const region = entryRegions.get(entry.id) ?? 'trunk';
    const [, regY, regZ] = regionCenters.get(region) ?? [centerX, centerY, centerZ];

    const rx = fx - centerX;
    const ry = fy - centerY;
    const rz = fz - centerZ;
    const localY = fy - regY;
    const localZ = fz - regZ;
    const side = resolveSideSign(entry, fx, centerX);

    let sx = 0;
    let sy = 0;
    let sz = 0;

    if (isOrgans) {
      // Vísceras: abertura horizontal limpa + profundidade discreta, quase sem deslocamento em Y
      sx = rx * 0.62 * localScale + side * 0.045 * regionalScale;
      sy = clamp(ry * 0.14 * localScale, -0.05, 0.055);
      sz = localZ * 0.48 * localScale;
    } else if (region === 'head') {
      // Cabeça: elevação bem limitada para nunca cruzar a TopBar + leve abertura lateral/Z
      sx = rx * 0.34 * localScale + side * 0.018 * regionalScale;
      sy = 0.048 * regionalScale + clamp(localY * 0.12 * localScale, -0.015, 0.022);
      sz = localZ * 0.28 * localScale;
    } else if (region === 'upper_limb') {
      // Membros superiores: abrem principalmente no eixo X, mantendo coesão do membro
      sx = side * 0.17 * regionalScale + rx * 0.32 * localScale;
      sy = 0.014 * regionalScale + clamp(localY * 0.05 * localScale, -0.015, 0.02);
      sz = localZ * 0.16 * localScale;
    } else if (region === 'lower_limb') {
      // Membros inferiores: abrem lateralmente em X e preservam ordem vertical acima do chão
      const legHeightNorm = clamp((fy - minY) / Math.max(spanY * 0.5, 0.2), 0, 1);
      sx = side * 0.12 * regionalScale + rx * 0.28 * localScale;
      sy = legHeightNorm * 0.024 * regionalScale;
      sz = localZ * 0.14 * localScale;
    } else {
      // Tronco: ancorado em Y, abertura prioritariamente horizontal (X) e ântero-posterior (Z)
      sx = rx * 0.52 * localScale + side * 0.03 * regionalScale;
      sy = clamp(localY * 0.07 * localScale, -0.025, 0.03);
      sz = localZ * 0.32 * localScale;
    }

    // Limites verticais rígidos: nunca abaixo do anel do chão nem acima do teto seguro
    if (bMin[1] + sy < FLOOR_CLEARANCE) {
      sy = FLOOR_CLEARANCE - bMin[1];
    }
    if (bMax[1] + sy > maxAllowedTopY) {
      sy = maxAllowedTopY - bMax[1];
    }

    // Offset para "Separar peça" individual
    const [dx, dy, dz] = normalizeVec3(rx, ry, rz, entry.id);
    const selDist = clamp(maxDim * 1.05, 0.12, 0.36);
    const selX = dx * selDist;
    let selY = clamp(dy * selDist * 0.65, -0.12, 0.12);
    const selZ = dz * selDist;
    if (bMin[1] + selY < FLOOR_CLEARANCE) {
      selY = Math.max(0, FLOOR_CLEARANCE - bMin[1]);
    }
    if (bMax[1] + selY > maxAllowedTopY) {
      selY = Math.min(selY, maxAllowedTopY - bMax[1]);
    }

    result.set(entry.id, {
      systemOffset: [sx, sy, sz],
      selectedOffset: [selX, selY, selZ],
    });
  }

  return result;
}
