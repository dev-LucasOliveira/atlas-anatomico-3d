import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../../utils/camera';
import { GlbLayerLoader } from './GlbLayerLoader';
import { LandmarkPins } from './LandmarkPins';

function CameraRig({ command, isOrbitingRef }) {
  const controlsRef = useRef(null);
  const { camera, invalidate } = useThree();
  const isAnimating = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...DEFAULT_CAMERA_POS));
  const goalTarget = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET));

  useEffect(() => {
    if (!command) return;
    goalPos.current.set(...command.position);
    goalTarget.current.set(...command.target);
    isAnimating.current = true;
    invalidate();
  }, [command, invalidate]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;
    const step = 1 - Math.exp(-6 * delta);
    camera.position.lerp(goalPos.current, step);
    controlsRef.current.target.lerp(goalTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.005 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.005
    ) {
      isAnimating.current = false;
    } else {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={DEFAULT_CAMERA_TARGET}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.05}
      maxDistance={4.2}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI - 0.12}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        isAnimating.current = false;
        isOrbitingRef.current = true;
      }}
      onEnd={() => {
        isOrbitingRef.current = false;
      }}
    />
  );
}

function FloatingLabel({ structure, activeLandmark, language, showLatinSubtitle }) {
  const [x, y, z] = activeLandmark ? activeLandmark.position : structure.focusTarget;
  const primaryName = activeLandmark ? activeLandmark.names[language] : structure.names[language];
  const latinName = activeLandmark ? activeLandmark.names.la : structure.names.la;
  const showLatin = showLatinSubtitle && language !== 'la' && latinName !== primaryName;

  return (
    <Html
      position={[x, y + (activeLandmark ? 0.085 : 0.055), z]}
      center
      style={{ pointerEvents: 'none', transform: 'translate3d(0, -18px, 0)' }}
    >
      <div className="whitespace-nowrap rounded-lg border border-cyan-400/50 bg-slate-950/90 px-2.5 py-1.5 text-center shadow-lg backdrop-blur-md">
        <p className="text-xs font-semibold text-cyan-200">{primaryName}</p>
        {showLatin && <p className="text-[10px] italic text-slate-400">{latinName}</p>}
      </div>
    </Html>
  );
}

export function AnatomyCanvas({
  layers,
  activatedSystems,
  showFascia,
  showLandmarks,
  landmarks,
  activeLandmarkId,
  selectedId,
  isolatedId,
  language,
  showLatinSubtitle,
  availableGlbs,
  catalogById,
  cameraCommand,
  onSelect,
  onSelectLandmark,
  onCatalogDiscovered,
}) {
  // Mantém o estado de hover isolado aqui para não re-renderizar painéis da UI ao mover o mouse
  const [hoveredId, setHoveredId] = useState(null);
  const activeLabelId = hoveredId ?? selectedId;
  const activeStructure = activeLabelId ? catalogById[activeLabelId] : undefined;
  const activeLandmark =
    !hoveredId && activeLandmarkId
      ? landmarks.find((lm) => lm.id === activeLandmarkId)
      : undefined;
  const isOrbitingRef = useRef(false);

  return (
    <div className="canvas-touch-area relative h-full w-full">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.25]}
        gl={{ powerPreference: 'high-performance', antialias: true }}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 42, near: 0.01, far: 30 }}
        onCreated={({ raycaster }) => {
          raycaster.firstHitOnly = true;
        }}
        onPointerMissed={(e) => {
          if (e.type === 'click') {
            onSelect(null);
          }
        }}
      >
        <color attach="background" args={['#060d1c']} />
        <fog attach="fog" args={['#060d1c', 5.5, 12]} />

        {/* Iluminação leve de estúdio médico (sem custo de shadow map por quadro) */}
        <ambientLight intensity={0.65} />
        <hemisphereLight args={['#dbeafe', '#0f172a', 0.75]} />
        <directionalLight position={[2.5, 3.5, 3]} intensity={1.3} />
        <directionalLight position={[-2.5, 2, -2]} intensity={0.65} color="#7dd3fc" />

        {/* Base de referência abaixo dos pés */}
        <group position={[0, 0.02, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32, 0.34, 64]} />
            <meshBasicMaterial color="#0ea5e9" transparent opacity={0.35} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.455, 64]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} />
          </mesh>
        </group>

        {/* Camadas 3D do Z-Anatomy (.glb) carregadas sob demanda */}
        {Object.keys(SYSTEM_GLB_PATHS).map((system) =>
          availableGlbs[system] && activatedSystems[system] ? (
            <GlbLayerLoader
              key={system}
              system={system}
              url={SYSTEM_GLB_PATHS[system]}
              layer={layers[system]}
              showFascia={showFascia}
              selectedId={selectedId}
              hoveredId={hoveredId}
              isolatedId={isolatedId}
              isOrbitingRef={isOrbitingRef}
              onSelect={(id) => onSelect(id)}
              onHover={setHoveredId}
              onCatalogDiscovered={onCatalogDiscovered}
            />
          ) : null,
        )}

        {showLandmarks && landmarks.length > 0 && (
          <LandmarkPins
            landmarks={landmarks}
            activeLandmarkId={activeLandmarkId}
            language={language}
            onSelectLandmark={onSelectLandmark}
          />
        )}

        {activeStructure && (
          <FloatingLabel
            structure={activeStructure}
            activeLandmark={activeLandmark}
            language={language}
            showLatinSubtitle={showLatinSubtitle}
          />
        )}

        <CameraRig command={cameraCommand} isOrbitingRef={isOrbitingRef} />
      </Canvas>
    </div>
  );
}
