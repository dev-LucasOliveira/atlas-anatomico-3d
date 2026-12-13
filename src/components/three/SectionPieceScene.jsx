import { Html, OrthographicCamera, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const CUT_FACE_NORMAL = new THREE.Vector3(0, 0, 1);

function OrthoCoordGrid() {
  const { linesGeo, xTicks, yTicks } = useMemo(() => {
    const positions = [];
    const xMin = -0.45;
    const xMax = 0.45;
    const yMin = 0.35;
    const yMax = 1.45;
    const z = 0.55;

    const xList = [];
    for (let x = -40; x <= 40; x += 5) {
      const xv = x / 100;
      positions.push(xv, yMin, z, xv, yMax, z);
      if (x % 10 === 0) xList.push(xv);
    }
    const yList = [];
    for (let y = 40; y <= 140; y += 5) {
      const yv = y / 100;
      positions.push(xMin, yv, z, xMax, yv, z);
      if (y % 10 === 0) yList.push(yv);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return { linesGeo: geo, xTicks: xList, yTicks: yList };
  }, []);

  return (
    <group>
      <lineSegments geometry={linesGeo}>
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.45} />
      </lineSegments>
      {xTicks.map((x) => (
        <Html key={`x-${x}`} position={[x, 1.44, 0.56]} center>
          <span className="rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
            {x.toFixed(1)}
          </span>
        </Html>
      ))}
      {xTicks.map((x) => (
        <Html key={`xb-${x}`} position={[x, 0.36, 0.56]} center>
          <span className="rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
            {x.toFixed(1)}
          </span>
        </Html>
      ))}
      {yTicks.map((y) => (
        <Html key={`y-${y}`} position={[-0.44, y, 0.56]} center>
          <span className="rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] font-bold text-amber-300">
            {y.toFixed(1)}
          </span>
        </Html>
      ))}
      {yTicks.map((y) => (
        <Html key={`yr-${y}`} position={[0.44, y, 0.56]} center>
          <span className="rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] font-bold text-amber-300">
            {y.toFixed(1)}
          </span>
        </Html>
      ))}
    </group>
  );
}

function projectPinsOnSurface(structures, rootGroup) {
  const raycaster = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  const dir = new THREE.Vector3(0, 0, -1);
  const worldNormal = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();

  return (structures ?? [])
    .map((item) => {
      if (Array.isArray(item.pin2d)) {
        const [x, y] = item.pin2d;
        origin.set(x, y, 2.0);
        raycaster.set(origin, dir);
        const hits = raycaster.intersectObject(rootGroup, true);
        if (hits.length > 0) {
          const hit = hits[0];
          if (hit.face) {
            normalMatrix.getNormalMatrix(hit.object.matrixWorld);
            worldNormal.copy(hit.face.normal).applyMatrix3(normalMatrix).normalize();
            if (worldNormal.z < 0) worldNormal.negate();
          } else {
            worldNormal.set(0, 0, 1);
          }
          return {
            ...item,
            position: [
              hit.point.x + worldNormal.x * 0.012,
              hit.point.y + worldNormal.y * 0.012,
              hit.point.z + Math.max(worldNormal.z * 0.012, 0.008),
            ],
            normal: [worldNormal.x, worldNormal.y, worldNormal.z],
          };
        }
        return {
          ...item,
          position: [x, y, 0.08],
          normal: [0, 0, 1],
        };
      }
      if (Array.isArray(item.position)) {
        return { ...item, normal: [0, 0, 1] };
      }
      return null;
    })
    .filter(Boolean);
}

function SectionPieceInner({
  piece,
  language,
  activeStructureId,
  hidePinNames,
  revealedPinIds,
  showGrid = false,
  onSelectStructure,
}) {
  const modelUrl = piece.modelPath ?? piece.url;
  const piecePins = useMemo(() => piece.pins ?? piece.structures ?? [], [piece.pins, piece.structures]);
  const usePinOcclusion =
    piece.pinOcclusion !== undefined
      ? piece.pinOcclusion
      : piecePins.some((item) => Array.isArray(item.pin2d));
  const gltf = useGLTF(modelUrl, '/draco/');
  const invalidate = useThree((state) => state.invalidate);
  const [pinsVisible, setPinsVisible] = useState(true);
  const pinsVisibleRef = useRef(true);
  const viewVecRef = useRef(new THREE.Vector3());

  const { normalizedGroup, projectedPins } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = (piece.targetHeight ?? 1.0) / maxDim;

    const wrapper = new THREE.Group();
    const rotGroup = new THREE.Group();
    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale,
    );
    rotGroup.position.set(0, 0.9, 0);
    rotGroup.rotation.y = piece.rotationY ?? 0;
    rotGroup.add(clone);

    clone.traverse((obj) => {
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
      if (obj instanceof THREE.Mesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          mat.side = THREE.DoubleSide;
          if ('roughness' in mat && typeof mat.roughness === 'number') {
            mat.roughness = Math.max(mat.roughness, 0.55);
          }
          if ('metalness' in mat && typeof mat.metalness === 'number') {
            mat.metalness = Math.min(mat.metalness, 0.05);
          }
          if ('envMapIntensity' in mat) {
            mat.envMapIntensity = 0.78;
          }
        }
      }
    });

    wrapper.add(rotGroup);
    wrapper.updateMatrixWorld(true);

    const pins = projectPinsOnSurface(piecePins, wrapper);
    return { normalizedGroup: wrapper, projectedPins: pins };
  }, [gltf.scene, piece.rotationY, piece.targetHeight, piecePins]);

  // Oclusão dos pins: oculta quando a câmera gira para o lado externo/posterior da peça
  useFrame(({ camera }) => {
    if (showGrid || !usePinOcclusion) return;
    const viewVec = viewVecRef.current;
    viewVec.set(camera.position.x, camera.position.y - 0.9, camera.position.z).normalize();
    const facingCut = viewVec.dot(CUT_FACE_NORMAL) > 0.14;
    if (facingCut !== pinsVisibleRef.current) {
      pinsVisibleRef.current = facingCut;
      setPinsVisible(facingCut);
    }
  });

  useEffect(() => {
    invalidate();
  }, [invalidate, normalizedGroup, activeStructureId, hidePinNames, revealedPinIds, showGrid]);

  return (
    <group>
      {showGrid && (
        <OrthographicCamera
          makeDefault
          position={[0, 0.9, 2.0]}
          zoom={620}
          near={0.01}
          far={20}
        />
      )}

      <primitive object={normalizedGroup} />

      {showGrid && <OrthoCoordGrid />}

      {!showGrid &&
        (pinsVisible || !usePinOcclusion) &&
        projectedPins.map((item) => {
          const isSelected = activeStructureId === item.id;
          const isNameHidden = Boolean(hidePinNames && !revealedPinIds?.has(item.id));
          const label = item.names[language] ?? item.names.pt;
          return (
            <Html
              key={item.id}
              position={item.position}
              center
              zIndexRange={isSelected ? [30, 20] : [10, 0]}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStructure?.(item);
                }}
                title={isNameHidden ? `#${item.number}` : label}
                className={`group relative flex items-center gap-1.5 whitespace-nowrap rounded-full border shadow-xl transition ${
                  isSelected
                    ? 'scale-110 border-amber-200 bg-amber-300 px-2.5 py-1 text-xs font-bold text-zinc-950'
                    : 'h-6 min-w-6 justify-center border-white/60 bg-zinc-950/90 px-1.5 text-[11px] font-bold text-zinc-100 hover:border-amber-300 hover:bg-amber-300 hover:text-zinc-950'
                }`}
              >
                {isSelected && (
                  <span className="pointer-events-none absolute -inset-1.5 animate-ping rounded-full border-2 border-amber-300/70" />
                )}
                <span>{item.number}</span>
                {isSelected && !isNameHidden && <span className="font-semibold">{label}</span>}
                {isSelected && isNameHidden && <span className="font-semibold">?</span>}
                {!isSelected && !isNameHidden && (
                  <span className="hidden max-w-28 truncate text-[10px] font-medium group-hover:inline">
                    {label}
                  </span>
                )}
              </button>
            </Html>
          );
        })}
    </group>
  );
}

class SectionErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html position={[0, 0.9, 0]} center>
          <div className="rounded-xl border border-rose-400/30 bg-zinc-900/95 px-4 py-2 text-xs text-rose-200 shadow-2xl">
            Não foi possível carregar esta peça 3D.
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

function SectionLoadingIndicator() {
  return (
    <Html position={[0, 0.9, 0]} center>
      <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 shadow-2xl">
        <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
        <span>Carregando peça 3D de laboratório...</span>
      </div>
    </Html>
  );
}

export function SectionPieceScene(props) {
  return (
    <SectionErrorBoundary key={props.piece?.id}>
      <Suspense fallback={<SectionLoadingIndicator />}>
        <SectionPieceInner {...props} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
