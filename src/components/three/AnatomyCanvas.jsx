import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../../utils/camera';
import { GlbLayerLoader } from './GlbLayerLoader';
import { LandmarkPins } from './LandmarkPins';

function CameraRig({ command }) {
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
      enableDamping={false}
      rotateSpeed={1.05}
      zoomSpeed={1.15}
      panSpeed={1.0}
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
      <div className="whitespace-nowrap rounded-lg border border-white/15 bg-zinc-950/90 px-2.5 py-1.5 text-center shadow-xl backdrop-blur-md">
        <p className="text-xs font-medium text-zinc-100">{primaryName}</p>
        {showLatin && <p className="text-[10px] italic text-zinc-400">{latinName}</p>}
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
  const activeStructure = selectedId ? catalogById[selectedId] : undefined;
  const activeLandmark = activeLandmarkId
    ? landmarks.find((lm) => lm.id === activeLandmarkId)
    : undefined;

  return (
    <div className="canvas-touch-area studio-backdrop relative h-full w-full">
      <Canvas
        frameloop="demand"
        dpr={1}
        gl={{ alpha: true, powerPreference: 'high-performance', antialias: true }}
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
        {/* Iluminação neutra de estúdio médico */}
        <ambientLight intensity={0.62} />
        <hemisphereLight args={['#f4f4f5', '#18181b', 0.7]} />
        <directionalLight position={[2.4, 3.4, 3.0]} intensity={1.2} color="#fffcf7" />
        <directionalLight position={[-2.5, 2.0, -2.2]} intensity={0.55} color="#e4e4e7" />

        {/* Base circular minimalista abaixo dos pés */}
        <group position={[0, 0.02, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.31, 0.322, 64]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.44, 0.444, 64]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.05} />
          </mesh>
        </group>

        {Object.keys(SYSTEM_GLB_PATHS).map((system) =>
          availableGlbs[system] && activatedSystems[system] ? (
            <GlbLayerLoader
              key={system}
              system={system}
              url={SYSTEM_GLB_PATHS[system]}
              layer={layers[system]}
              showFascia={showFascia}
              selectedId={selectedId}
              isolatedId={isolatedId}
              onSelect={(id) => onSelect(id)}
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

        <CameraRig command={cameraCommand} />
      </Canvas>
    </div>
  );
}
