import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../../utils/camera';
import { GlbLayerLoader } from './GlbLayerLoader';
import { LandmarkPins } from './LandmarkPins';
import { PrototypeHumanBody } from './PrototypeHumanBody';

function CameraRig({ command, isOrbitingRef }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...DEFAULT_CAMERA_POS));
  const goalTarget = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET));

  useEffect(() => {
    if (!command) return;
    goalPos.current.set(...command.position);
    goalTarget.current.set(...command.target);
    isAnimating.current = true;
  }, [command]);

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
    <Html position={[x, y + 0.05, z]} center style={{ pointerEvents: 'none' }}>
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
  hoveredId,
  isolatedId,
  language,
  showLatinSubtitle,
  availableGlbs,
  catalogById,
  cameraCommand,
  onSelect,
  onSelectLandmark,
  onHover,
  onCatalogDiscovered,
}) {
  const activeLabelId = hoveredId ?? selectedId;
  const activeStructure = activeLabelId ? catalogById[activeLabelId] : undefined;
  const activeLandmark =
    !hoveredId && activeLandmarkId
      ? landmarks.find((lm) => lm.id === activeLandmarkId)
      : undefined;
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);
  const isOrbitingRef = useRef(false);

  return (
    <div className="canvas-touch-area relative h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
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

        {/* Se houver arquivos .glb em public/models/, carrega por camada; caso contrário usa o protótipo */}
        {anyGlbLoaded ? (
          Object.keys(SYSTEM_GLB_PATHS).map((system) =>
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
                onHover={onHover}
                onCatalogDiscovered={onCatalogDiscovered}
              />
            ) : null,
          )
        ) : (
          <PrototypeHumanBody
            layers={layers}
            selectedId={selectedId}
            hoveredId={hoveredId}
            isolatedId={isolatedId}
            onSelect={(id) => onSelect(id)}
            onHover={onHover}
          />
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
