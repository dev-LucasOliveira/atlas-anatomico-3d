import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createHighlightedAnatomyClone,
  getPooledAnatomyMaterial,
  setMaterialClipActive,
} from '../../utils/anatomyMaterials';
import { isPointClipped } from '../../utils/cutPlane';
import { computeSystemExplodeOffsets } from '../../utils/explode';
import { isFasciaOrBursa, resolveDynamicAnatomyEntry } from '../../utils/zAnatomyCatalog';
import { EXPLODE_FRAME_PRIORITY, explodeWrapperName } from './useExplodeFollow';

const NOOP_RAYCAST = () => {};
const DEFAULT_RAYCAST = THREE.Mesh.prototype.raycast;
const EMPTY_CLIPPING_PLANES = [];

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
  clipPlane,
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
          ? obj.material.map((m) => getPooledAnatomyMaterial(pool, m, system, partId, isMirrored))
          : getPooledAnatomyMaterial(pool, obj.material, system, partId, isMirrored);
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

    const computedOffsets = computeSystemExplodeOffsets(structuresMap.values());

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
      const offsets = computedOffsets.get(partId) ?? {
        systemOffset: [0, 0, 0],
        selectedOffset: [0, 0, 0],
      };
      explodeData.set(partId, {
        systemTarget: new THREE.Vector3(...offsets.systemOffset),
        selectedTarget: new THREE.Vector3(...offsets.selectedOffset),
      });
      if (entry) {
        entry.explodeOffset = offsets.systemOffset;
        entry.explodeSelectedOffset = offsets.selectedOffset;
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
      const data = partExplodeData.get(partId);
      let target;
      if (explodeMode === 'all') {
        target = data?.systemTarget ? data.systemTarget.clone() : new THREE.Vector3();
      } else if (explodeMode === 'selected' && partId === explodeTargetId) {
        target = data?.selectedTarget ? data.selectedTarget.clone() : new THREE.Vector3();
      } else {
        target = new THREE.Vector3();
      }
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

  // Aplica/remove plano de corte anatômico no pool de materiais (e na peça destacada)
  useEffect(() => {
    const planes = clipPlane ? [clipPlane] : EMPTY_CLIPPING_PLANES;

    const applyClip = (mat) => {
      const nextSide = clipPlane ? THREE.DoubleSide : (mat.userData.baseSide ?? THREE.FrontSide);
      const hadPlanes = (mat.clippingPlanes?.length ?? 0) > 0;
      const hasPlanes = planes.length > 0;
      mat.clippingPlanes = planes;
      setMaterialClipActive(mat, hasPlanes);
      if (mat.side !== nextSide || hadPlanes !== hasPlanes) {
        mat.side = nextSide;
        mat.needsUpdate = true;
      }
    };

    for (const mat of materialPool.values()) {
      applyClip(mat);
    }

    for (const mesh of prevSelectedMeshesRef.current) {
      const currentMat = mesh.material;
      if (Array.isArray(currentMat)) {
        currentMat.forEach(applyClip);
      } else if (currentMat) {
        applyClip(currentMat);
      }
    }

    invalidate();
  }, [clipPlane, invalidate, materialPool]);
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
            ? base.map((m) => createHighlightedAnatomyClone(m, highlightTone))
            : createHighlightedAnatomyClone(base, highlightTone);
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
        if (clipPlane && isPointClipped(e.point, clipPlane)) return;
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
