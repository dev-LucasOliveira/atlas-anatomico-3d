import { Html, useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from 'three-mesh-bvh';
import { isFasciaOrBursa, resolveDynamicAnatomyEntry } from '../../utils/zAnatomyCatalog';

if (!THREE.BufferGeometry.prototype.computeBoundsTree) {
  THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
  THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
  THREE.Mesh.prototype.raycast = acceleratedRaycast;
}

const NOOP_RAYCAST = () => {};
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

  // Para malhas multi-primitivas (ex.: ventre muscular + tendão), o GLTFLoader cria um Group pai
  // com o nome anatômico original em userData.name.
  const parent = object.parent;
  if (parent && parent !== sceneRoot && parent.type === 'Group') {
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
  if (/liver/.test(n)) return '#7d2c23';
  if (/gallbladder|bile/.test(n)) return '#3f6212';
  if (/stomach/.test(n)) return '#c97865';
  if (/pancreas/.test(n)) return '#d9a760';
  if (/kidney|renal/.test(n)) return '#8b2e38';
  if (/lung/.test(n)) return '#d97f8a';
  if (/trachea|bronch|epiglottis/.test(n)) return '#d6cbbd';
  if (/colon|jejunum|duodenum|appendix|taenia/.test(n)) return '#cf7b6f';
  if (/bladder|ureter|urethra/.test(n)) return '#c9886b';
  if (/thyroid|parathyroid|suprarenal|parotid|submandibular|sublingual|hypophysis|pineal/.test(n)) {
    return '#c96b63';
  }
  if (/tongue|palate|uvula|pharynx|gingiva/.test(n)) return '#c45b68';
  return '#b85d58';
}

function normalizeZAnatomyMaterial(mat, system, meshName, isMirrored) {
  const cloned = mat.clone();
  const matName = cloned.name ?? '';
  const isThinSheet = /fascia|ligament|capsule|cartilage|bursa|peritoneum|pleura/i.test(matName);

  // Evita desenhar os dois lados de cada malha sólida (corta 50% do overdraw na GPU),
  // compensando a escala negativa das peças esquerdas (.l) com BackSide.
  cloned.side = isThinSheet
    ? THREE.DoubleSide
    : isMirrored
      ? THREE.BackSide
      : THREE.FrontSide;
  cloned.emissive.set('#000000');
  cloned.emissiveIntensity = 0;

  if (system === 'skeletal') {
    if (/^bone/i.test(matName) || cloned.metalness > 0.25) {
      cloned.color.set('#ebe2d0');
      cloned.metalness = 0.04;
      cloned.roughness = 0.62;
    } else {
      cloned.metalness = Math.min(cloned.metalness, 0.08);
    }
  } else if (system === 'muscular') {
    const isMuscleShader =
      !/tendon|cartilage|ligament|fascia|bursa|capsule/i.test(matName) &&
      (cloned.metalness > 0.2 ||
        (cloned.color.r > 0.85 && cloned.color.g > 0.85 && cloned.color.b > 0.85));

    if (isMuscleShader) {
      const baseKey = (meshName ?? '').replace(/\.[lr]$/, '');
      const tint = MUSCLE_PALETTE[hashString(baseKey) % MUSCLE_PALETTE.length];
      cloned.color.set(tint);
      cloned.metalness = 0.04;
      cloned.roughness = 0.5;
    } else if (/tendon/i.test(matName)) {
      cloned.color.set('#e8d4cf');
      cloned.metalness = 0.03;
      cloned.roughness = 0.55;
    } else {
      cloned.metalness = 0.04;
      cloned.roughness = Math.max(cloned.roughness, 0.35);
    }
  } else if (system === 'vascular') {
    if (cloned.metalness > 0.25) {
      cloned.color.set('#9e2a2f');
      cloned.metalness = 0.05;
      cloned.roughness = 0.42;
    } else {
      cloned.metalness = 0.05;
      cloned.roughness = 0.36;
    }
  } else if (system === 'organs') {
    if (/^organ/i.test(matName) || /^bronchi/i.test(matName)) {
      cloned.color.set(getOrganColorByName(meshName));
    }
    cloned.metalness = 0.04;
    cloned.roughness = 0.44;
  }

  cloned.userData.baseColorHex = cloned.color.getHex();
  cloned.userData.baseOpacity = /fascia|peritoneum/i.test(matName) ? 0.3 : (cloned.opacity ?? 1);
  return cloned;
}

function updateMeshAppearance(mesh, partId, selectedId, hoveredId, isolatedId, layerOpacity) {
  const isSelected = partId === selectedId;
  const isHovered = partId === hoveredId;
  const isDimmed = isolatedId !== null && partId !== isolatedId;
  const effectiveOpacity = isDimmed ? Math.min(layerOpacity, 0.12) : layerOpacity;

  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const mat of materials) {
    if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
    if (mat.userData.baseColorHex !== undefined) {
      mat.color.setHex(mat.userData.baseColorHex);
    }
    const finalOpacity = effectiveOpacity * (mat.userData.baseOpacity ?? 1);
    const nextTransparent = finalOpacity < 0.99;

    if (mat.transparent !== nextTransparent) {
      mat.transparent = nextTransparent;
      mat.needsUpdate = true;
    }
    mat.opacity = finalOpacity;
    mat.depthWrite = !nextTransparent;

    if (isSelected) {
      mat.emissive.set('#06b6d4');
      mat.emissiveIntensity = 0.6;
    } else if (isHovered && !isDimmed) {
      mat.emissive.set('#38bdf8');
      mat.emissiveIntensity = 0.35;
    } else {
      mat.emissive.set('#000000');
      mat.emissiveIntensity = 0;
    }
  }
}

function GlbScene({
  system,
  url,
  layer,
  showFascia,
  selectedId,
  hoveredId,
  isolatedId,
  isOrbitingRef,
  onSelect,
  onHover,
  onCatalogDiscovered,
}) {
  const gltf = useGLTF(url, '/draco/');
  const invalidate = useThree((state) => state.invalidate);

  const { clonedScene, discoveredStructures, meshesByPartId } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);

    const structuresMap = new Map();
    const partMeshesMap = new Map();
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();

    clone.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;

      const rawObjName = getOriginalNodeName(obj);
      if (/\.[jtg]$/.test(rawObjName)) {
        obj.visible = false;
        obj.layers.set(1);
        obj.raycast = NOOP_RAYCAST;
        return;
      }

      if (obj.geometry && !obj.geometry.boundsTree) {
        obj.geometry.computeBoundsTree();
      }

      const partId = resolvePartId(obj, clone);
      if (!partId) return;

      const isMirrored = obj.matrixWorld.determinant() < 0;

      if (obj.material) {
        obj.material = Array.isArray(obj.material)
          ? obj.material.map((m) => normalizeZAnatomyMaterial(m, system, partId, isMirrored))
          : normalizeZAnatomyMaterial(obj.material, system, partId, isMirrored);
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

    return {
      clonedScene: clone,
      discoveredStructures: Array.from(structuresMap.values()),
      meshesByPartId: partMeshesMap,
    };
  }, [gltf.scene, system]);

  useEffect(() => {
    onCatalogDiscovered?.(system, discoveredStructures);
  }, [discoveredStructures, onCatalogDiscovered, system]);

  const prevBatchRef = useRef({ opacity: null, isolatedId: undefined, showFascia: null });
  const prevHighlightRef = useRef({ selectedId: null, hoveredId: null });

  useEffect(() => {
    const batchChanged =
      prevBatchRef.current.opacity !== layer.opacity ||
      prevBatchRef.current.isolatedId !== isolatedId ||
      prevBatchRef.current.showFascia !== showFascia;

    if (batchChanged) {
      for (const [partId, meshes] of meshesByPartId.entries()) {
        const hiddenFascia =
          (system === 'muscular' || system === 'organs') && !showFascia && isFasciaOrBursa(partId);
        for (const mesh of meshes) {
          mesh.visible = !hiddenFascia;
          mesh.layers.set(hiddenFascia ? 1 : 0);
          mesh.raycast = hiddenFascia ? NOOP_RAYCAST : acceleratedRaycast;
          if (!hiddenFascia) {
            updateMeshAppearance(mesh, partId, selectedId, hoveredId, isolatedId, layer.opacity);
          }
        }
      }
      prevBatchRef.current = { opacity: layer.opacity, isolatedId, showFascia };
      prevHighlightRef.current = { selectedId, hoveredId };
      invalidate();
      return;
    }

    const idsToRefresh = new Set([
      prevHighlightRef.current.selectedId,
      prevHighlightRef.current.hoveredId,
      selectedId,
      hoveredId,
    ]);

    for (const partId of idsToRefresh) {
      if (!partId) continue;
      const meshes = meshesByPartId.get(partId);
      if (!meshes) continue;
      for (const mesh of meshes) {
        if (!mesh.visible) continue;
        updateMeshAppearance(mesh, partId, selectedId, hoveredId, isolatedId, layer.opacity);
      }
    }

    prevHighlightRef.current = { selectedId, hoveredId };
    invalidate();
  }, [hoveredId, invalidate, isolatedId, layer.opacity, layer.visible, meshesByPartId, selectedId, showFascia, system]);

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
      onPointerOver={(e) => {
        if (isOrbitingRef?.current) return;
        e.stopPropagation();
        const id = resolvePartId(e.object, clonedScene);
        if (id) {
          onHover(id);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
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
      <div className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/50 bg-slate-950/90 px-3.5 py-2 text-xs font-medium text-cyan-200 shadow-2xl backdrop-blur-md">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-cyan-400" />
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
