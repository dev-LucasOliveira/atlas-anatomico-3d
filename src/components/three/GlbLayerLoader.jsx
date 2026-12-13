import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { isFasciaOrBursa, resolveDynamicAnatomyEntry } from '../../utils/zAnatomyCatalog';
import { EXPLODE_FRAME_PRIORITY, explodeWrapperName } from './useExplodeFollow';

const NOOP_RAYCAST = () => {};
const DEFAULT_RAYCAST = THREE.Mesh.prototype.raycast;
const MUSCLE_PALETTE = ['#b53a36', '#a83431', '#c14942', '#9e2e2c', '#ba423d'];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function getOriginalNodeName(node) {
  return node?.userData?.name || node?.name || '';
}

function resolvePartId(object, sceneRoot) {
  if (!object) return null;
  if (object.userData?.partId) return object.userData.partId;

  const parent = object.parent;
  if (parent && parent !== sceneRoot && parent.type === 'Group') {
    if (parent.userData?.partId) return parent.userData.partId;
    const parentName = getOriginalNodeName(parent);
    if (parentName && !/\.[jtg]$/.test(parentName)) {
      return parentName;
    }
  }

  let current = object;
  while (current && current !== sceneRoot) {
    const rawName = getOriginalNodeName(current);
    if (rawName && !/\.[jtg]$/.test(rawName)) {
      return rawName;
    }
    current = current.parent;
  }
  return null;
}

function getOrganColorByName(partName) {
  const n = (partName ?? '').toLowerCase();
  if (/spleen/.test(n)) return '#6e2c4b';
  if (/thymus/.test(n)) return '#d9a48f';
  if (/tonsil/.test(n)) return '#c96573';
  if (/\bnodes?\b/.test(n)) return '#8da85e';
  if (/liver/.test(n)) return '#7d2c23';
  if (/gallbladder|bile/.test(n)) return '#3f6212';
  if (/stomach/.test(n)) return '#c97865';
  if (/pancreas/.test(n)) return '#d9a760';
  if (/kidney|renal/.test(n)) return '#8b2e38';
  if (/lung/.test(n)) return '#d97f8a';
  if (/trachea|bronch|epiglottis/.test(n)) return '#d6cbbd';
  if (/colon|jejunum|duodenum|appendix|taenia/.test(n)) return '#cf7b6f';
  if (/bladder|ureter|urethra/.test(n)) return '#c9886b';
  if (/testis|epididymis|prostate|seminal|penis|deferens|ejaculatory/.test(n)) return '#c7837a';
  if (/thyroid|parathyroid|suprarenal|parotid|submandibular|sublingual|hypophysis|pineal/.test(n)) {
    return '#c96b63';
  }
  if (/tongue|palate|uvula|pharynx|gingiva/.test(n)) return '#c45b68';
  return '#b85d58';
}

function resolveMaterialSpec(srcMat, system, partName, isMirrored) {
  const matName = srcMat?.name ?? '';
  const isThinSheet = /fascia|ligament|capsule|cartilage|bursa|peritoneum|pleura/i.test(matName);
  const side = isThinSheet ? THREE.DoubleSide : isMirrored ? THREE.BackSide : THREE.FrontSide;

  const color = srcMat?.color ? srcMat.color.clone() : new THREE.Color('#cccccc');
  const metalness = srcMat?.metalness ?? 0;

  if (system === 'skeletal') {
    if (/^bone/i.test(matName) || metalness > 0.25) {
      color.set('#ebe2d0');
    }
  } else if (system === 'muscular') {
    const isMuscleShader =
      !/tendon|cartilage|ligament|fascia|bursa|capsule/i.test(matName) &&
      (metalness > 0.2 || (color.r > 0.85 && color.g > 0.85 && color.b > 0.85));

    if (isMuscleShader) {
      const baseKey = (partName ?? '').replace(/\.[lr]$/, '');
      color.set(MUSCLE_PALETTE[hashString(baseKey) % MUSCLE_PALETTE.length]);
    } else if (/tendon/i.test(matName)) {
      color.set('#e8d4cf');
    }
  } else if (system === 'vascular') {
    if (metalness > 0.25) {
      color.set('#9e2a2f');
    }
  } else if (system === 'organs') {
    if (/^organ/i.test(matName) || /^bronchi/i.test(matName) || /^lymph/i.test(matName)) {
      color.set(getOrganColorByName(partName));
    }
  } else if (system === 'nervous') {
    if (/^frontal lobe/i.test(matName)) color.set('#df9a8c');
    else if (/^parietal lobe/i.test(matName)) color.set('#d9b38c');
    else if (/^temporal lobe/i.test(matName)) color.set('#c99b84');
    else if (/^occipital lobe/i.test(matName)) color.set('#b8969e');
    else if (/^limbic lobe/i.test(matName)) color.set('#d4878f');
    else if (/^insula/i.test(matName)) color.set('#c78c80');
    else if (/^interlobar sulci/i.test(matName)) color.set('#7d5c55');
    else if (/^nerve/i.test(matName)) color.set('#e8c547');
    else if (/^bone/i.test(matName)) color.set('#ebe2d0');
  }

  const baseOpacity = /fascia|peritoneum/i.test(matName) ? 0.3 : (srcMat?.opacity ?? 1);
  const shininess = system === 'vascular' ? 26 : system === 'skeletal' ? 16 : 12;
  const hex = color.getHexString();

  return {
    key: `${system}:${hex}:${side}:${baseOpacity.toFixed(2)}`,
    color,
    side,
    baseOpacity,
    shininess,
  };
}

/**
 * Reutiliza materiais idênticos entre centenas de malhas da mesma camada
 * (reduzindo centenas de trocas de material na GPU para ~10–15 materiais por camada).
 */
function getPooledMaterial(pool, srcMat, system, partName, isMirrored) {
  const spec = resolveMaterialSpec(srcMat, system, partName, isMirrored);
  const existing = pool.get(spec.key);
  if (existing) return existing;

  const mat = new THREE.MeshPhongMaterial({
    color: spec.color,
    emissive: new THREE.Color('#000000'),
    emissiveIntensity: 0,
    specular: new THREE.Color('#1f1f1f'),
    shininess: spec.shininess,
    side: spec.side,
    transparent: spec.baseOpacity < 0.99,
    opacity: spec.baseOpacity,
    depthWrite: spec.baseOpacity >= 0.99,
  });
  mat.userData.baseOpacity = spec.baseOpacity;
  pool.set(spec.key, mat);
  return mat;
}

function createHighlightedClone(baseMat, tone = 'selected') {
  const emissiveColors = {
    selected: '#d97706',
    target: '#d97706',
    correct: '#16a34a',
    wrong: '#dc2626',
  };
  const emissiveIntensity = tone === 'target' ? 0.85 : 0.55;
  const highlighted = baseMat.clone();
  highlighted.emissive.set(emissiveColors[tone] ?? emissiveColors.selected);
  highlighted.emissiveIntensity = emissiveIntensity;
  highlighted.transparent = false;
  highlighted.opacity = 1;
  highlighted.depthWrite = true;
  return highlighted;
}

function GlbScene({
  system,
  url,
  layer,
  showFascia,
  selectedId,
  isolatedId,
  quizHighlightId,
  quizHighlightTone,
  hiddenIds,
  explodeMode,
  explodeTargetId,
  onSelect,
  onCatalogDiscovered,
}) {
  const gltf = useGLTF(url, '/draco/');
  const invalidate = useThree((state) => state.invalidate);
  const animationActiveRef = useRef(false);

  const {
    clonedScene,
    discoveredStructures,
    meshesByPartId,
    partWrappersMap,
    partExplodeData,
    materialPool,
  } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);

    const pool = new Map();
    const structuresMap = new Map();
    const partMeshesMap = new Map();
    const explodeData = new Map();
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();

    clone.traverse((obj) => {
      obj.matrixAutoUpdate = false;
      if (!(obj instanceof THREE.Mesh)) return;

      const rawObjName = getOriginalNodeName(obj);
      if (/\.[jtg]$/.test(rawObjName)) {
        obj.visible = false;
        obj.layers.set(1);
        obj.raycast = NOOP_RAYCAST;
        return;
      }

      const partId = resolvePartId(obj, clone);
      if (!partId) return;

      const isMirrored = obj.matrixWorld.determinant() < 0;

      if (obj.material) {
        const assigned = Array.isArray(obj.material)
          ? obj.material.map((m) => getPooledMaterial(pool, m, system, partId, isMirrored))
          : getPooledMaterial(pool, obj.material, system, partId, isMirrored);
        obj.material = assigned;
        obj.userData.pooledMaterial = assigned;
      }

      const list = partMeshesMap.get(partId);
      if (list) {
        list.push(obj);
      } else {
        partMeshesMap.set(partId, [obj]);
      }

      if (!structuresMap.has(partId)) {
        const targetObject =
          obj.parent && obj.parent !== clone && obj.parent.type === 'Group' ? obj.parent : obj;
        box.setFromObject(targetObject);
        box.getCenter(center);
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.02);
        const dist = THREE.MathUtils.clamp(maxDim * 2.4, 0.09, 0.85);

        const entry = resolveDynamicAnatomyEntry(partId, system);
        if (entry) {
          entry.focusTarget = [center.x, center.y, center.z];
          entry.cameraOffset = [dist * 0.42, dist * 0.16, dist];
          entry.bounds = {
            min: [box.min.x, box.min.y, box.min.z],
            max: [box.max.x, box.max.y, box.max.z],
          };
          structuresMap.set(partId, entry);
        }
      }
    });

    const systemCenter = new THREE.Vector3();
    const targetCount = structuresMap.size;
    for (const entry of structuresMap.values()) {
      systemCenter.add(new THREE.Vector3(...entry.focusTarget));
    }
    if (targetCount > 0) systemCenter.multiplyScalar(1 / targetCount);

    const wrappersMap = new Map();
    for (const [partId, meshes] of partMeshesMap.entries()) {
      const wrapper = new THREE.Group();
      wrapper.name = explodeWrapperName(partId);
      wrapper.userData.partId = partId;
      clone.add(wrapper);
      for (const mesh of meshes) {
        wrapper.attach(mesh);
      }
      wrappersMap.set(partId, wrapper);

      const entry = structuresMap.get(partId);
      const focus = entry?.focusTarget ? new THREE.Vector3(...entry.focusTarget) : new THREE.Vector3();
      const direction = focus.clone().sub(systemCenter);
      if (direction.lengthSq() < 0.0001) {
        const hash = hashString(partId);
        direction.set(
          hash % 2 === 0 ? 1 : -1,
          ((hash >> 1) % 2 === 0 ? 0.35 : -0.35),
          ((hash >> 2) % 2 === 0 ? 0.25 : -0.25),
        );
      }
      direction.normalize();

      const bounds = entry?.bounds;
      const maxDim = bounds
        ? Math.max(
            bounds.max[0] - bounds.min[0],
            bounds.max[1] - bounds.min[1],
            bounds.max[2] - bounds.min[2],
            0.02,
          )
        : 0.2;
      explodeData.set(partId, {
        direction,
        distance: THREE.MathUtils.clamp(maxDim * 1.45, 0.16, 0.72),
      });
      if (entry) {
        entry.explodeOffset = direction
          .clone()
          .multiplyScalar(THREE.MathUtils.clamp(maxDim * 1.45, 0.16, 0.72))
          .toArray();
      }
    }

    clone.updateMatrixWorld(true);

    return {
      clonedScene: clone,
      discoveredStructures: Array.from(structuresMap.values()),
      meshesByPartId: partMeshesMap,
      partWrappersMap: wrappersMap,
      partExplodeData: explodeData,
      materialPool: pool,
    };
  }, [gltf.scene, system]);

  useEffect(() => {
    onCatalogDiscovered?.(system, discoveredStructures);
  }, [discoveredStructures, onCatalogDiscovered, system]);

  useEffect(() => {
    if (explodeMode === 'none') {
      for (const wrapper of partWrappersMap.values()) {
        wrapper.position.set(0, 0, 0);
      }
      animationActiveRef.current = false;
      invalidate();
      return;
    }

    for (const [partId, wrapper] of partWrappersMap.entries()) {
      const shouldExplode =
        explodeMode === 'all' ||
        (explodeMode === 'selected' && partId === explodeTargetId);
      const data = partExplodeData.get(partId);
      const target = shouldExplode
        ? data.direction.clone().multiplyScalar(data.distance)
        : new THREE.Vector3();
      wrapper.userData.explodeTarget = target;
    }
    animationActiveRef.current = true;
    invalidate();
  }, [
    explodeMode,
    explodeTargetId,
    invalidate,
    partExplodeData,
    partWrappersMap,
  ]);

  useFrame((_, delta) => {
    if (!animationActiveRef.current) return;

    let stillMoving = false;
    const easing = 1 - Math.exp(-delta * 2.25);
    for (const wrapper of partWrappersMap.values()) {
      const target = wrapper.userData.explodeTarget ?? new THREE.Vector3();
      if (wrapper.position.distanceToSquared(target) > 0.00001) {
        wrapper.position.lerp(target, easing);
        stillMoving = true;
      } else {
        wrapper.position.copy(target);
      }
    }

    if (!stillMoving) {
      animationActiveRef.current = false;
    } else {
      invalidate();
    }
  }, EXPLODE_FRAME_PRIORITY);

  // Atualiza opacidade/isolamento direto nos poucos materiais compartilhados do pool
  useEffect(() => {
    const isLayerDimmed = isolatedId !== null;
    const effectiveOpacity = isLayerDimmed ? Math.min(layer.opacity, 0.12) : layer.opacity;

    for (const mat of materialPool.values()) {
      const finalOpacity = effectiveOpacity * (mat.userData.baseOpacity ?? 1);
      const nextTransparent = finalOpacity < 0.99;
      if (mat.transparent !== nextTransparent) {
        mat.transparent = nextTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = finalOpacity;
      mat.depthWrite = !nextTransparent;
    }

    for (const [partId, meshes] of meshesByPartId.entries()) {
      const hiddenFascia =
        (system === 'muscular' || system === 'organs' || system === 'nervous') &&
        !showFascia &&
        isFasciaOrBursa(partId);
      const hiddenByUser = hiddenIds.includes(partId);
      for (const mesh of meshes) {
        const isHidden = hiddenFascia || hiddenByUser;
        mesh.visible = !isHidden;
        mesh.layers.set(isHidden ? 1 : 0);
        mesh.raycast = isHidden ? NOOP_RAYCAST : DEFAULT_RAYCAST;
      }
    }

    invalidate();
  }, [
    hiddenIds,
    invalidate,
    isolatedId,
    layer.opacity,
    layer.visible,
    materialPool,
    meshesByPartId,
    showFascia,
    system,
  ]);

  // Destaca apenas a única estrutura selecionada com um clone temporário de material
  const prevSelectedMeshesRef = useRef([]);
  useEffect(() => {
    const restorePrevious = () => {
      for (const mesh of prevSelectedMeshesRef.current) {
        const currentMat = mesh.material;
        const pooledMat = mesh.userData.pooledMaterial;
        if (pooledMat && currentMat !== pooledMat) {
          mesh.material = pooledMat;
          if (Array.isArray(currentMat)) {
            currentMat.forEach((m) => m.dispose());
          } else {
            currentMat?.dispose();
          }
        }
      }
      prevSelectedMeshesRef.current = [];
    };

    restorePrevious();

    const highlightId = quizHighlightId ?? selectedId;
    const highlightTone = quizHighlightId ? quizHighlightTone : 'selected';
    if (highlightId) {
      const selectedMeshes = meshesByPartId.get(highlightId);
      if (selectedMeshes) {
        for (const mesh of selectedMeshes) {
          const base = mesh.userData.pooledMaterial;
          if (!base) continue;
          mesh.material = Array.isArray(base)
            ? base.map((m) => createHighlightedClone(m, highlightTone))
            : createHighlightedClone(base, highlightTone);
          prevSelectedMeshesRef.current.push(mesh);
        }
      }
    }

    invalidate();
    return restorePrevious;
  }, [
    invalidate,
    isolatedId,
    meshesByPartId,
    quizHighlightId,
    quizHighlightTone,
    selectedId,
  ]);

  if (!layer.visible) return null;

  return (
    <primitive
      object={clonedScene}
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        const id = resolvePartId(e.object, clonedScene);
        if (id) onSelect(id);
      }}
    />
  );
}

class GlbErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function LoadingIndicator() {
  return (
    <Html position={[0, 1.05, 0]} center>
      <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 shadow-2xl">
        <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
        <span>Carregando camada 3D...</span>
      </div>
    </Html>
  );
}

export function GlbLayerLoader(props) {
  return (
    <GlbErrorBoundary fallback={null}>
      <Suspense fallback={<LoadingIndicator />}>
        <GlbScene {...props} />
      </Suspense>
    </GlbErrorBoundary>
  );
}
