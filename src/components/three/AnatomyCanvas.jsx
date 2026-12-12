import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../../utils/camera';
import { GlbLayerLoader } from './GlbLayerLoader';
import { LandmarkPins } from './LandmarkPins';

const CAMERA_TRANSITION_MS = 650;

function createStudioBackgroundTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.44,
      size * 0.04,
      size * 0.5,
      size * 0.5,
      size * 0.72,
    );
    grad.addColorStop(0, '#20242d');
    grad.addColorStop(0.55, '#13161c');
    grad.addColorStop(1, '#0a0b0f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CameraRig({ command }) {
  const controlsRef = useRef(null);
  const { camera, invalidate } = useThree();
  const animRef = useRef({
    active: false,
    startTime: 0,
    startPos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    startTarget: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
    goalPos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    goalTarget: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
  });

  useEffect(() => {
    if (!command || !controlsRef.current) return;
    const anim = animRef.current;
    anim.startPos.copy(camera.position);
    anim.startTarget.copy(controlsRef.current.target);
    anim.goalPos.set(...command.position);
    anim.goalTarget.set(...command.target);
    anim.startTime = performance.now();
    anim.active = true;
    invalidate();
  }, [camera, command, invalidate]);

  useFrame(() => {
    const anim = animRef.current;
    if (!anim.active || !controlsRef.current) return;

    const elapsed = performance.now() - anim.startTime;
    const t = Math.min(elapsed / CAMERA_TRANSITION_MS, 1);
    const eased = 1 - Math.pow(1 - t, 3);

    camera.position.lerpVectors(anim.startPos, anim.goalPos, eased);
    controlsRef.current.target.lerpVectors(anim.startTarget, anim.goalTarget, eased);
    controlsRef.current.update();

    if (t >= 1) {
      anim.active = false;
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
      dampingFactor={0.2}
      rotateSpeed={1.0}
      zoomSpeed={1.1}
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
        animRef.current.active = false;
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
      <div className="whitespace-nowrap rounded-lg border border-white/15 bg-zinc-950/95 px-2.5 py-1.5 text-center shadow-xl">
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
  quizHighlightId,
  quizHighlightTone,
  hiddenIds,
  explodeMode,
  explodeTargetId,
  explodeSystem,
  onSelect,
  onSelectLandmark,
  onCatalogDiscovered,
}) {
  const studioBg = useMemo(() => createStudioBackgroundTexture(), []);
  const activeStructure = selectedId ? catalogById[selectedId] : undefined;
  const activeLandmark = activeLandmarkId
    ? landmarks.find((lm) => lm.id === activeLandmarkId)
    : undefined;

  return (
    <div className="canvas-touch-area relative h-full w-full bg-[#0d0f13]">
      <Canvas
        frameloop="demand"
        dpr={1}
        gl={{
          alpha: false,
          stencil: false,
          powerPreference: 'high-performance',
          antialias: true,
        }}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 42, near: 0.01, far: 30 }}
        onPointerMissed={(e) => {
          if (e.type === 'click') {
            onSelect(null);
          }
        }}
      >
        <primitive object={studioBg} attach="background" />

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
              quizHighlightId={quizHighlightId}
              quizHighlightTone={quizHighlightTone}
              hiddenIds={hiddenIds}
              explodeMode={explodeSystem === system ? explodeMode : 'none'}
              explodeTargetId={explodeSystem === system ? explodeTargetId : null}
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
