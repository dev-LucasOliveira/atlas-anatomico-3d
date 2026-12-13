import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../../utils/camera';
import { createClipPlane, updateThreeClipPlane } from '../../utils/cutPlane';
import { GlbLayerLoader } from './GlbLayerLoader';
import { LandmarkPins } from './LandmarkPins';
import { SectionPieceScene } from './SectionPieceScene';
import { useExplodeFollow } from './useExplodeFollow';

const CAMERA_DAMP_LAMBDA = 5.4;
// Pausa entre eventos de scroll que separa um gesto do seguinte
const WHEEL_GESTURE_GAP_MS = 160;
const MIN_DISTANCE = 0.05;
const MAX_DISTANCE = 6.5;

const CLINICAL_TONE_MAPPING = THREE.AgXToneMapping ?? THREE.NeutralToneMapping;

function CameraFillLight({ intensity = 0.28 }) {
  const lightRef = useRef(null);

  useFrame(({ camera }) => {
    const light = lightRef.current;
    if (!light) return;
    light.position.copy(camera.position);
  });

  return <directionalLight ref={lightRef} intensity={intensity} color="#f5f8ff" />;
}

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
  const { camera, gl, invalidate } = useThree();
  const animRef = useRef({
    active: false,
    goalPos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    goalTarget: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
  });

  useEffect(() => {
    if (!command || !controlsRef.current) return;
    const anim = animRef.current;
    anim.goalPos.set(...command.position);
    anim.goalTarget.set(...command.target);
    anim.active = true;
    invalidate();
  }, [command, invalidate]);

  // Zoom proporcional no cursor (mouse + trackpad suave) e pan com Shift+Scroll / horizontal
  useEffect(() => {
    const domElement = gl.domElement;
    if (!domElement) return;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const plane = new THREE.Plane();
    const planeNormal = new THREE.Vector3();
    const cursorWorld = new THREE.Vector3();
    const offset = new THREE.Vector3();
    const shift = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const upVec = new THREE.Vector3();

    const clampTarget = (target) => {
      target.x = THREE.MathUtils.clamp(target.x, -1.6, 1.6);
      target.y = THREE.MathUtils.clamp(target.y, -0.3, 2.3);
      target.z = THREE.MathUtils.clamp(target.z, -1.6, 1.6);
    };

    // O listener fica no contêiner para cobrir também os marcadores HTML sobre o canvas
    const wheelTarget = domElement.closest('.canvas-touch-area') ?? domElement;
    let wheelIsPan = false;
    let lastWheelTime = -Infinity;
    let pinchStartDist = null;

    const handleWheel = (event) => {
      const controls = controlsRef.current;
      if (!controls) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      animRef.current.active = false;

      const scaleUnit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
      const dx = event.deltaX * scaleUnit;
      const dy = event.deltaY * scaleUnit;

      offset.subVectors(camera.position, controls.target);
      const curDist = offset.length();

      // O modo (pan ou zoom) é decidido no início do gesto e mantido até ele acabar,
      // para o trackpad não alternar entre os dois no meio do movimento
      if (event.timeStamp - lastWheelTime > WHEEL_GESTURE_GAP_MS) {
        wheelIsPan = Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 1;
      }
      lastWheelTime = event.timeStamp;

      // Shift + Scroll ou gesto horizontal no trackpad -> pan livre em tela (ctrlKey = pinça)
      if (event.shiftKey || (!event.ctrlKey && wheelIsPan)) {
        const panScale = (curDist * 0.0014);
        rightVec.setFromMatrixColumn(camera.matrixWorld, 0);
        upVec.setFromMatrixColumn(camera.matrixWorld, 1);

        const moveX = (event.shiftKey && Math.abs(dx) < 1 ? dy : dx) * panScale;
        const moveY = (event.shiftKey ? 0 : -dy) * panScale;

        shift
          .copy(rightVec)
          .multiplyScalar(moveX)
          .addScaledVector(upVec, moveY);

        controls.target.add(shift);
        clampTarget(controls.target);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        invalidate();
        return;
      }

      // Zoom proporcional suave (suporta pinça ctrlKey no trackpad, trackpad 2 dedos e scroll do mouse)
      const sensitivity = event.ctrlKey ? 0.008 : 0.0022;
      const clampedY = THREE.MathUtils.clamp(dy, -140, 140);
      const zoomFactor = Math.exp(clampedY * sensitivity);
      const nextDist = THREE.MathUtils.clamp(curDist * zoomFactor, MIN_DISTANCE, MAX_DISTANCE);
      const ratio = nextDist / (curDist || 1);

      if (Math.abs(ratio - 1) < 1e-4) return;

      // Ao aproximar (zoom in), move o pivô e a câmera em direção ao ponto exato sob o cursor
      if (ratio < 1) {
        const rect = domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        camera.getWorldDirection(planeNormal);
        plane.setFromNormalAndCoplanarPoint(planeNormal, controls.target);

        if (raycaster.ray.intersectPlane(plane, cursorWorld)) {
          shift.subVectors(cursorWorld, controls.target).multiplyScalar(1 - ratio);
          controls.target.add(shift);
          clampTarget(controls.target);
        }
      }

      offset.multiplyScalar(ratio);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    // Safari no macOS envia a pinça como eventos de gesto, não como wheel com ctrlKey.
    // Em telas de toque o OrbitControls já trata a pinça.
    const handleGestureStart = (event) => {
      event.preventDefault();
      const controls = controlsRef.current;
      if (!controls || navigator.maxTouchPoints > 0) return;
      animRef.current.active = false;
      pinchStartDist = camera.position.distanceTo(controls.target);
    };

    const handleGestureChange = (event) => {
      event.preventDefault();
      const controls = controlsRef.current;
      if (!controls || pinchStartDist === null || !(event.scale > 0)) return;
      const nextDist = THREE.MathUtils.clamp(
        pinchStartDist / event.scale,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
      offset.subVectors(camera.position, controls.target).setLength(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    const handleGestureEnd = (event) => {
      event.preventDefault();
      pinchStartDist = null;
    };

    const handleKeyDown = (event) => {
      // Não intercepta atalhos do navegador (Cmd/Ctrl + A, S, D, W...)
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return;

      const controls = controlsRef.current;
      if (!controls) return;

      let panX = 0;
      let panY = 0;
      if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') panY = 1;
      else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') panY = -1;
      else if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') panX = -1;
      else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') panX = 1;
      else return;

      event.preventDefault();
      animRef.current.active = false;

      offset.subVectors(camera.position, controls.target);
      const step = Math.max(offset.length() * 0.08, 0.015);

      rightVec.setFromMatrixColumn(camera.matrixWorld, 0);
      upVec.setFromMatrixColumn(camera.matrixWorld, 1);

      shift
        .copy(rightVec)
        .multiplyScalar(panX * step)
        .addScaledVector(upVec, panY * step);

      controls.target.add(shift);
      clampTarget(controls.target);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    };

    wheelTarget.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    wheelTarget.addEventListener('gesturestart', handleGestureStart);
    wheelTarget.addEventListener('gesturechange', handleGestureChange);
    wheelTarget.addEventListener('gestureend', handleGestureEnd);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      wheelTarget.removeEventListener('wheel', handleWheel, { capture: true });
      wheelTarget.removeEventListener('gesturestart', handleGestureStart);
      wheelTarget.removeEventListener('gesturechange', handleGestureChange);
      wheelTarget.removeEventListener('gestureend', handleGestureEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [camera, gl, invalidate]);

  useFrame((state, delta) => {
    const anim = animRef.current;
    if (!anim.active || !controlsRef.current) return;

    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;
    const cam = state.camera;

    cam.position.set(
      THREE.MathUtils.damp(cam.position.x, anim.goalPos.x, CAMERA_DAMP_LAMBDA, dt),
      THREE.MathUtils.damp(cam.position.y, anim.goalPos.y, CAMERA_DAMP_LAMBDA, dt),
      THREE.MathUtils.damp(cam.position.z, anim.goalPos.z, CAMERA_DAMP_LAMBDA, dt),
    );

    controls.target.set(
      THREE.MathUtils.damp(controls.target.x, anim.goalTarget.x, CAMERA_DAMP_LAMBDA, dt),
      THREE.MathUtils.damp(controls.target.y, anim.goalTarget.y, CAMERA_DAMP_LAMBDA, dt),
      THREE.MathUtils.damp(controls.target.z, anim.goalTarget.z, CAMERA_DAMP_LAMBDA, dt),
    );

    const posDone = cam.position.distanceToSquared(anim.goalPos) < 1e-6;
    const targetDone = controls.target.distanceToSquared(anim.goalTarget) < 1e-6;

    if (posDone && targetDone) {
      cam.position.copy(anim.goalPos);
      controls.target.copy(anim.goalTarget);
      controls.update();
      anim.active = false;
    } else {
      controls.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={DEFAULT_CAMERA_TARGET}
      enableDamping
      dampingFactor={0.18}
      enableZoom
      enablePan
      screenSpacePanning
      rotateSpeed={0.95}
      panSpeed={1.25}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI - 0.08}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.PAN,
        RIGHT: THREE.MOUSE.PAN,
      }}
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
  const groupRef = useExplodeFollow(structure.id);
  const [x, y, z] = activeLandmark ? activeLandmark.position : structure.focusTarget;
  const primaryName = activeLandmark ? activeLandmark.names[language] : structure.names[language];
  const latinName = activeLandmark ? activeLandmark.names.la : structure.names.la;
  const showLatin = showLatinSubtitle && language !== 'la' && latinName !== primaryName;

  return (
    <group ref={groupRef}>
      <Html
        position={[x, y + (activeLandmark ? 0.045 : 0.05), z]}
        center
        style={{ pointerEvents: 'none', transform: 'translate3d(0, -10px, 0)' }}
      >
        <div className="whitespace-nowrap rounded-lg border border-white/15 bg-zinc-950/95 px-2.5 py-1.5 text-center shadow-xl">
          <p className="text-xs font-medium text-zinc-100">{primaryName}</p>
          {showLatin && <p className="text-[10px] italic text-zinc-400">{latinName}</p>}
        </div>
      </Html>
    </group>
  );
}

const NOOP_RAYCAST = () => {};

function CutPlaneSync({ clipPlane, cutState }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (cutState?.enabled) {
      updateThreeClipPlane(clipPlane, cutState);
    }
    invalidate();
  }, [
    clipPlane,
    cutState,
    cutState?.axis,
    cutState?.enabled,
    cutState?.inverted,
    cutState?.position,
    invalidate,
  ]);

  if (!cutState?.enabled || !cutState.showGuide) return null;

  const pos = cutState.position ?? 0;
  let position = [0, 0.9, 0];
  let rotation = [0, 0, 0];
  let args = [0.65, 1.85];

  if (cutState.axis === 'x') {
    position = [pos, 0.9, 0];
    rotation = [0, Math.PI / 2, 0];
    args = [0.55, 1.85];
  } else if (cutState.axis === 'y') {
    position = [0, pos, 0];
    rotation = [-Math.PI / 2, 0, 0];
    args = [0.75, 0.45];
  } else {
    position = [0, 0.9, pos];
    rotation = [0, 0, 0];
    args = [0.75, 1.85];
  }

  return (
    <mesh position={position} rotation={rotation} raycast={NOOP_RAYCAST}>
      <planeGeometry args={args} />
      <meshBasicMaterial
        color="#f59e0b"
        transparent
        opacity={0.07}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

export function AnatomyCanvas({
  theme = 'dark',
  layers,
  activatedSystems,
  showFascia,
  showLandmarks,
  landmarks,
  activeLandmarkId,
  selectedId,
  structurePanelOpen = false,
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
  explodeIntensity = 0.5,
  layerExplodeOffsets,
  cutState,
  activeSectionPiece,
  hideSectionPinNames,
  revealedSectionPinIds,
  sectionGridMode = false,
  onSelect,
  onSelectSectionStructure,
  onSelectLandmark,
  onCatalogDiscovered,
}) {
  const studioBg = useMemo(() => createStudioBackgroundTexture(), []);
  const clipPlane = useMemo(() => createClipPlane(), []);
  const isLightTheme = theme === 'light';
  const activeStructure = selectedId ? catalogById[selectedId] : undefined;
  const activeLandmark = activeLandmarkId
    ? landmarks.find((lm) => lm.id === activeLandmarkId)
    : undefined;

  return (
    <div className="canvas-touch-area relative h-full w-full bg-[#0d0f13]">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{
          alpha: false,
          stencil: false,
          powerPreference: 'high-performance',
          antialias: true,
          toneMapping: CLINICAL_TONE_MAPPING,
          toneMappingExposure: isLightTheme ? 0.98 : 1.08,
        }}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 42, near: 0.01, far: 30 }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
        }}
        onPointerMissed={(e) => {
          if (e.type === 'click') {
            onSelect(null);
          }
        }}
      >
        <primitive object={studioBg} attach="background" />

        {/* IBL procedural de estúdio médico (resolution=256, frames=1: assa uma única vez, 0 KB externo) */}
        <Environment
          resolution={256}
          frames={1}
          environmentIntensity={isLightTheme ? 0.72 : 0.95}
        >
          {/* Softbox superior neutro */}
          <Lightformer
            form="rect"
            intensity={1.35}
            color="#ffffff"
            position={[0.6, 4.2, 2.4]}
            scale={[6, 5, 1]}
            target={[0, 0.95, 0]}
          />
          {/* Preenchimento lateral frio suave */}
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#dce8ff"
            position={[-3.8, 1.8, 2.2]}
            scale={[4.5, 6, 1]}
            target={[0, 0.95, 0]}
          />
          {/* Recorte traseiro suave */}
          <Lightformer
            form="ring"
            intensity={1.3}
            color="#e4efff"
            position={[-1.2, 3.0, -3.6]}
            scale={4.5}
            target={[0, 0.95, 0]}
          />
          {/* Rebatedor inferior sutil para cavidades */}
          <Lightformer
            form="rect"
            intensity={0.45}
            color="#333a47"
            position={[0, -2.5, 0.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[6, 6, 1]}
          />
        </Environment>

        {/* Rig de iluminação de estúdio médico: Hemisphere + 3 pontos + micro-fill de câmera */}
        <hemisphereLight
          args={['#eef3ff', '#2a2f3a', activeSectionPiece ? 0.65 : 0.55]}
        />
        {/* Key Light frontal superior-direita */}
        <directionalLight
          position={[2.6, 3.6, 3.2]}
          intensity={activeSectionPiece ? 1.15 : 1.45}
          color="#fffcf5"
        />
        {/* Fill Light frontal esquerda-baixa */}
        <directionalLight
          position={[-2.8, 1.2, 2.4]}
          intensity={0.45}
          color="#dce8ff"
        />
        {/* Rim Light traseira superior para recorte contra o fundo grafite */}
        <directionalLight
          position={[-1.4, 3.0, -3.2]}
          intensity={isLightTheme ? 0.55 : activeSectionPiece ? 0.72 : 0.9}
          color="#e4efff"
        />
        {/* Micro-fill acoplado à câmera para legibilidade em zoom interno/posterior */}
        <CameraFillLight intensity={activeSectionPiece ? 0.25 : 0.3} />

        {/* Base circular minimalista abaixo dos pés */}
        {!activeSectionPiece && (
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
        )}

        {activeSectionPiece ? (
          <SectionPieceScene
            piece={activeSectionPiece}
            language={language}
            activeStructureId={selectedId}
            hidePinNames={hideSectionPinNames}
            revealedPinIds={revealedSectionPinIds}
            showGrid={sectionGridMode}
            onSelectStructure={onSelectSectionStructure}
          />
        ) : (
          <>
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
                  explodeMode={
                    explodeMode === 'layers'
                      ? 'layers'
                      : explodeSystem === system
                        ? explodeMode
                        : 'none'
                  }
                  explodeTargetId={explodeSystem === system ? explodeTargetId : null}
                  explodeIntensity={explodeIntensity}
                  layerOffsetX={layerExplodeOffsets?.[system] ?? 0}
                  clipPlane={cutState?.enabled ? clipPlane : null}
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
                partId={selectedId}
              />
            )}

            {activeStructure && (!structurePanelOpen || activeLandmark) && (
              <FloatingLabel
                structure={activeStructure}
                activeLandmark={activeLandmark}
                language={language}
                showLatinSubtitle={showLatinSubtitle}
              />
            )}

            <CutPlaneSync clipPlane={clipPlane} cutState={cutState} />
          </>
        )}

        <CameraRig command={cameraCommand} />
      </Canvas>
    </div>
  );
}
