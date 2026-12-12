import { Html } from '@react-three/drei';
import * as THREE from 'three';

const PIN_GEOMETRY = new THREE.SphereGeometry(0.006, 12, 12);
const PIN_ACTIVE_GEOMETRY = new THREE.SphereGeometry(0.0085, 12, 12);
const PIN_MATERIAL = new THREE.MeshBasicMaterial({
  color: '#e4e4e7',
  depthTest: false,
});
const PIN_ACTIVE_MATERIAL = new THREE.MeshBasicMaterial({
  color: '#fbbf24',
  depthTest: false,
});

export function LandmarkPins({
  landmarks,
  activeLandmarkId,
  language,
  onSelectLandmark,
}) {
  if (!landmarks || landmarks.length === 0) return null;

  return (
    <group name="bone_landmark_pins">
      {landmarks.map((lm) => {
        const isActive = activeLandmarkId === lm.id;
        return (
          <group key={lm.id} position={lm.position}>
            <mesh
              geometry={isActive ? PIN_ACTIVE_GEOMETRY : PIN_GEOMETRY}
              material={isActive ? PIN_ACTIVE_MATERIAL : PIN_MATERIAL}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLandmark(lm);
              }}
            />

            <Html center zIndexRange={[20, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLandmark(lm);
                }}
                title={lm.names[language]}
                className={`flex h-5 min-w-5 items-center justify-center rounded-full border px-1 text-[10px] font-semibold shadow-lg transition ${
                  isActive
                    ? 'scale-115 border-amber-200 bg-amber-400 text-zinc-950 ring-2 ring-amber-400/40'
                    : 'border-white/30 bg-zinc-950/90 text-zinc-100 hover:scale-110 hover:border-white hover:bg-white hover:text-zinc-950'
                }`}
              >
                {lm.index}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
