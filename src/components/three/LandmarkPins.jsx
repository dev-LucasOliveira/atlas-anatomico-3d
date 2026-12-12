import { Html } from '@react-three/drei';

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
            {/* Esfera 3D discreta ancorada na superfície do osso */}
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectLandmark(lm);
              }}
            >
              <sphereGeometry args={[isActive ? 0.009 : 0.0065, 14, 14]} />
              <meshStandardMaterial
                color={isActive ? '#fbbf24' : '#38bdf8'}
                emissive={isActive ? '#f59e0b' : '#0284c7'}
                emissiveIntensity={0.8}
                depthTest={false}
              />
            </mesh>

            {/* Marcador numérico interativo com tamanho fixo legível em qualquer zoom */}
            <Html center zIndexRange={[20, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLandmark(lm);
                }}
                title={lm.names[language]}
                className={`flex h-5 min-w-5 items-center justify-center rounded-full border px-1 text-[10px] font-bold shadow-lg transition ${
                  isActive
                    ? 'scale-115 border-amber-200 bg-amber-400 text-slate-950 ring-2 ring-amber-300/60'
                    : 'border-cyan-200/80 bg-slate-950/90 text-cyan-200 hover:scale-110 hover:bg-cyan-500 hover:text-slate-950'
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
