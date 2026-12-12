import { useMemo } from 'react';
import * as THREE from 'three';
import { usePartMaterialProps } from '../../hooks/usePartMaterialProps';
import { AnatomyPart } from './AnatomyPart';

function createTubeGeometry(
  points,
  radius,
  tubularSegments = 28,
  radialSegments = 10,
) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

function InteractiveStructure({
  id,
  baseColor,
  opacity,
  visible,
  selectedId,
  hoveredId,
  isolatedId,
  onSelect,
  onHover,
  renderContent,
}) {
  const matProps = usePartMaterialProps({
    id,
    baseColor,
    opacity,
    selectedId,
    hoveredId,
    isolatedId,
  });

  return (
    <AnatomyPart
      id={id}
      visible={visible}
      isolatedId={isolatedId}
      onSelect={onSelect}
      onHover={onHover}
    >
      {renderContent(matProps)}
    </AnatomyPart>
  );
}

export function PrototypeHumanBody({
  layers,
  selectedId,
  hoveredId,
  isolatedId,
  onSelect,
  onHover,
}) {
  const geometries = useMemo(() => {
    const spineGeo = createTubeGeometry(
      [
        [0, 1.54, -0.02],
        [0, 1.44, -0.035],
        [0, 1.28, -0.075],
        [0, 1.12, -0.055],
        [0, 0.98, -0.035],
        [0, 0.88, -0.055],
      ],
      0.022,
      32,
      12,
    );

    const clavicleRGeo = createTubeGeometry(
      [
        [-0.018, 1.41, 0.082],
        [-0.08, 1.43, 0.07],
        [-0.14, 1.41, 0.03],
        [-0.195, 1.415, 0.01],
      ],
      0.011,
      16,
      8,
    );
    const clavicleLGeo = createTubeGeometry(
      [
        [0.018, 1.41, 0.082],
        [0.08, 1.43, 0.07],
        [0.14, 1.41, 0.03],
        [0.195, 1.415, 0.01],
      ],
      0.011,
      16,
      8,
    );

    // 7 pares de costelas estilizadas formando a caixa torácica
    const ribGeos = [];
    for (let i = 0; i < 7; i++) {
      const y = 1.37 - i * 0.036;
      const width = 0.095 + Math.sin(((i + 1) / 8) * Math.PI) * 0.045;
      const depthFront = 0.075 + Math.sin(((i + 1) / 8) * Math.PI) * 0.02;
      const depthBack = -0.065;

      ribGeos.push(
        createTubeGeometry(
          [
            [-0.02, y + 0.015, depthBack],
            [-width * 0.85, y + 0.005, -0.02],
            [-width, y - 0.01, 0.03],
            [-0.02, y - 0.02, depthFront],
          ],
          0.0085,
          16,
          7,
        ),
      );
      ribGeos.push(
        createTubeGeometry(
          [
            [0.02, y + 0.015, depthBack],
            [width * 0.85, y + 0.005, -0.02],
            [width, y - 0.01, 0.03],
            [0.02, y - 0.02, depthFront],
          ],
          0.0085,
          16,
          7,
        ),
      );
    }

    // Arco aórtico + aorta descendente
    const aortaGeo = createTubeGeometry(
      [
        [0.015, 1.31, 0.025],
        [0.01, 1.37, 0.015],
        [0.018, 1.385, -0.01],
        [0.014, 1.28, -0.02],
        [0.01, 1.05, -0.015],
        [0.008, 0.91, -0.005],
      ],
      0.013,
      36,
      10,
    );

    // Veias cavas superior e inferior
    const venaCavaGeo = createTubeGeometry(
      [
        [-0.025, 1.42, 0.01],
        [-0.025, 1.32, 0.015],
        [-0.025, 1.18, 0.0],
        [-0.022, 0.92, -0.005],
      ],
      0.013,
      28,
      10,
    );

    const carotidRGeo = createTubeGeometry(
      [
        [-0.01, 1.38, 0.01],
        [-0.028, 1.46, 0.015],
        [-0.032, 1.58, 0.012],
      ],
      0.0065,
      16,
      8,
    );
    const carotidLGeo = createTubeGeometry(
      [
        [0.015, 1.38, 0.008],
        [0.028, 1.46, 0.015],
        [0.032, 1.58, 0.012],
      ],
      0.0065,
      16,
      8,
    );

    const jugularRGeo = createTubeGeometry(
      [
        [-0.026, 1.41, 0.012],
        [-0.044, 1.49, 0.012],
        [-0.046, 1.58, 0.008],
      ],
      0.0065,
      16,
      8,
    );
    const jugularLGeo = createTubeGeometry(
      [
        [0.026, 1.41, 0.012],
        [0.044, 1.49, 0.012],
        [0.046, 1.58, 0.008],
      ],
      0.0065,
      16,
      8,
    );

    const femoralRGeo = createTubeGeometry(
      [
        [-0.015, 0.91, 0.0],
        [-0.075, 0.85, 0.025],
        [-0.088, 0.68, 0.022],
        [-0.086, 0.49, -0.01],
      ],
      0.0075,
      20,
      8,
    );
    const femoralLGeo = createTubeGeometry(
      [
        [0.015, 0.91, 0.0],
        [0.075, 0.85, 0.025],
        [0.088, 0.68, 0.022],
        [0.086, 0.49, -0.01],
      ],
      0.0075,
      20,
      8,
    );

    const saphenousRGeo = createTubeGeometry(
      [
        [-0.078, 0.84, 0.03],
        [-0.068, 0.65, 0.025],
        [-0.072, 0.46, 0.02],
        [-0.074, 0.25, 0.02],
        [-0.076, 0.09, 0.015],
      ],
      0.0055,
      24,
      8,
    );
    const saphenousLGeo = createTubeGeometry(
      [
        [0.078, 0.84, 0.03],
        [0.068, 0.65, 0.025],
        [0.072, 0.46, 0.02],
        [0.074, 0.25, 0.02],
        [0.076, 0.09, 0.015],
      ],
      0.0055,
      24,
      8,
    );

    return {
      spineGeo,
      clavicleRGeo,
      clavicleLGeo,
      ribGeos,
      aortaGeo,
      venaCavaGeo,
      carotidRGeo,
      carotidLGeo,
      jugularRGeo,
      jugularLGeo,
      femoralRGeo,
      femoralLGeo,
      saphenousRGeo,
      saphenousLGeo,
    };
  }, []);

  const shared = {
    selectedId,
    hoveredId,
    isolatedId,
    onSelect,
    onHover,
  };

  const BONE_COLOR = '#e6decb';
  const MUSCLE_COLOR = '#b94842';
  const ARTERY_COLOR = '#e11d48';
  const VEIN_COLOR = '#2563eb';

  const skel = layers.skeletal;
  const musc = layers.muscular;
  const vasc = layers.vascular;
  const org = layers.organs;

  return (
    <group name="prototype_human_body">
      {/* ==================== SKELETAL LAYER ==================== */}
      <InteractiveStructure
        id="cranium"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.66, 0]}>
            <mesh scale={[0.92, 1.08, 1.05]} castShadow receiveShadow>
              <sphereGeometry args={[0.095, 28, 24]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            {/* Arco zigomático / região facial */}
            <mesh position={[0, -0.045, 0.045]} scale={[0.85, 0.72, 0.7]} castShadow>
              <boxGeometry args={[0.115, 0.085, 0.08]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="mandible"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.545, 0.032]}>
            <mesh scale={[1, 0.65, 0.95]} castShadow>
              <cylinderGeometry args={[0.055, 0.044, 0.06, 16, 1, false, -Math.PI * 0.5, Math.PI]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0, -0.015, 0.025]} castShadow>
              <boxGeometry args={[0.065, 0.03, 0.032]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="spine"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group>
            <mesh geometry={geometries.spineGeo} castShadow>
              <meshStandardMaterial {...mat} />
            </mesh>
            {/* Processos espinhosos estilizados */}
            {Array.from({ length: 18 }).map((_, idx) => {
              const y = 0.92 + idx * 0.034;
              const z = -0.055 - Math.sin((idx / 17) * Math.PI) * 0.025;
              return (
                <mesh key={idx} position={[0, y, z]} castShadow>
                  <boxGeometry args={[0.038, 0.02, 0.026]} />
                  <meshStandardMaterial {...mat} />
                </mesh>
              );
            })}
          </group>
        )}
      />

      <InteractiveStructure
        id="clavicle_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.clavicleRGeo} castShadow>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="clavicle_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.clavicleLGeo} castShadow>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="sternum"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.28, 0.088]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <boxGeometry args={[0.044, 0.042, 0.018]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0, -0.005, 0.005]} castShadow>
              <boxGeometry args={[0.03, 0.16, 0.015]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="ribcage"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group>
            {geometries.ribGeos.map((geo, idx) => (
              <mesh key={idx} geometry={geo} castShadow>
                <meshStandardMaterial {...mat} />
              </mesh>
            ))}
          </group>
        )}
      />

      <InteractiveStructure
        id="pelvis"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 0.91, 0]}>
            <mesh position={[-0.08, 0.03, -0.005]} rotation={[0.15, 0.2, 0.35]} scale={[1.2, 1.0, 0.55]} castShadow>
              <sphereGeometry args={[0.068, 16, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.08, 0.03, -0.005]} rotation={[0.15, -0.2, -0.35]} scale={[1.2, 1.0, 0.55]} castShadow>
              <sphereGeometry args={[0.068, 16, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0, -0.04, 0.035]} castShadow>
              <boxGeometry args={[0.12, 0.045, 0.032]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      {/* Úmeros */}
      <InteractiveStructure
        id="humerus_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.225, 1.24, 0]} rotation={[0, 0, -0.08]} castShadow>
            <capsuleGeometry args={[0.017, 0.25, 8, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="humerus_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.225, 1.24, 0]} rotation={[0, 0, 0.08]} castShadow>
            <capsuleGeometry args={[0.017, 0.25, 8, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      {/* Rádio e Ulna */}
      <InteractiveStructure
        id="radius_ulna_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[-0.265, 0.96, 0.02]} rotation={[0.12, 0, -0.09]}>
            <mesh position={[-0.009, 0, 0]} castShadow>
              <capsuleGeometry args={[0.01, 0.22, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.009, 0, 0]} castShadow>
              <capsuleGeometry args={[0.01, 0.22, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="radius_ulna_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0.265, 0.96, 0.02]} rotation={[0.12, 0, 0.09]}>
            <mesh position={[-0.009, 0, 0]} castShadow>
              <capsuleGeometry args={[0.01, 0.22, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.009, 0, 0]} castShadow>
              <capsuleGeometry args={[0.01, 0.22, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      {/* Fêmures */}
      <InteractiveStructure
        id="femur_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[-0.1, 0.68, 0]}>
            <mesh rotation={[0, 0, 0.05]} castShadow>
              <capsuleGeometry args={[0.021, 0.34, 8, 14]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            {/* Cabeça/Colo do fêmur */}
            <mesh position={[0.025, 0.19, 0]} rotation={[0, 0, 0.9]} castShadow>
              <capsuleGeometry args={[0.015, 0.04, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="femur_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0.1, 0.68, 0]}>
            <mesh rotation={[0, 0, -0.05]} castShadow>
              <capsuleGeometry args={[0.021, 0.34, 8, 14]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[-0.025, 0.19, 0]} rotation={[0, 0, -0.9]} castShadow>
              <capsuleGeometry args={[0.015, 0.04, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      {/* Patelas */}
      <InteractiveStructure
        id="patella_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.098, 0.47, 0.038]} scale={[0.9, 1.05, 0.55]} castShadow>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="patella_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.098, 0.47, 0.038]} scale={[0.9, 1.05, 0.55]} castShadow>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      {/* Tíbia e Fíbula */}
      <InteractiveStructure
        id="tibia_fibula_r"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[-0.098, 0.27, 0]}>
            <mesh position={[0.008, 0, 0.004]} castShadow>
              <capsuleGeometry args={[0.017, 0.33, 8, 12]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[-0.016, -0.005, -0.008]} castShadow>
              <capsuleGeometry args={[0.008, 0.32, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="tibia_fibula_l"
        baseColor={BONE_COLOR}
        opacity={skel.opacity}
        visible={skel.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0.098, 0.27, 0]}>
            <mesh position={[-0.008, 0, 0.004]} castShadow>
              <capsuleGeometry args={[0.017, 0.33, 8, 12]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.016, -0.005, -0.008]} castShadow>
              <capsuleGeometry args={[0.008, 0.32, 6, 10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      {/* ==================== MUSCULAR LAYER ==================== */}
      <InteractiveStructure
        id="pectoralis_major_r"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.085, 1.315, 0.095]} rotation={[0.1, 0.18, 0]} scale={[1.15, 0.85, 0.42]} castShadow>
            <sphereGeometry args={[0.072, 18, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="pectoralis_major_l"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.085, 1.315, 0.095]} rotation={[0.1, -0.18, 0]} scale={[1.15, 0.85, 0.42]} castShadow>
            <sphereGeometry args={[0.072, 18, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="deltoid_r"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.215, 1.385, 0]} rotation={[0, 0, -0.22]} scale={[0.78, 1.2, 0.85]} castShadow>
            <sphereGeometry args={[0.056, 16, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="deltoid_l"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.215, 1.385, 0]} rotation={[0, 0, 0.22]} scale={[0.78, 1.2, 0.85]} castShadow>
            <sphereGeometry args={[0.056, 16, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="biceps_brachii_r"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.232, 1.23, 0.026]} rotation={[0, 0, -0.08]} scale={[0.85, 1.45, 0.9]} castShadow>
            <capsuleGeometry args={[0.028, 0.11, 8, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="biceps_brachii_l"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.232, 1.23, 0.026]} rotation={[0, 0, 0.08]} scale={[0.85, 1.45, 0.9]} castShadow>
            <capsuleGeometry args={[0.028, 0.11, 8, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="rectus_abdominis"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.07, 0.082]}>
            {[-0.026, 0.026].map((xPos, colIdx) =>
              [0.08, 0.02, -0.04, -0.1].map((yPos, rowIdx) => (
                <mesh
                  key={`${colIdx}-${rowIdx}`}
                  position={[xPos, yPos, 0]}
                  scale={[1, 0.9, 0.48]}
                  castShadow
                >
                  <sphereGeometry args={[0.028, 12, 12]} />
                  <meshStandardMaterial {...mat} />
                </mesh>
              )),
            )}
          </group>
        )}
      />

      <InteractiveStructure
        id="quadriceps_r"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.105, 0.69, 0.032]} rotation={[0, 0, 0.05]} scale={[1.05, 1.2, 0.9]} castShadow>
            <capsuleGeometry args={[0.045, 0.22, 10, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="quadriceps_l"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.105, 0.69, 0.032]} rotation={[0, 0, -0.05]} scale={[1.05, 1.2, 0.9]} castShadow>
            <capsuleGeometry args={[0.045, 0.22, 10, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="gastrocnemius_r"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.1, 0.31, -0.032]} scale={[0.92, 1.4, 0.95]} castShadow>
            <sphereGeometry args={[0.042, 14, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="gastrocnemius_l"
        baseColor={MUSCLE_COLOR}
        opacity={musc.opacity}
        visible={musc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.1, 0.31, -0.032]} scale={[0.92, 1.4, 0.95]} castShadow>
            <sphereGeometry args={[0.042, 14, 14]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      {/* ==================== VASCULAR LAYER ==================== */}
      <InteractiveStructure
        id="aorta"
        baseColor={ARTERY_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.aortaGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="vena_cava"
        baseColor={VEIN_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.venaCavaGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="carotid_artery_r"
        baseColor={ARTERY_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.carotidRGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="carotid_artery_l"
        baseColor={ARTERY_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.carotidLGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="jugular_vein_r"
        baseColor={VEIN_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.jugularRGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="jugular_vein_l"
        baseColor={VEIN_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.jugularLGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="femoral_artery_r"
        baseColor={ARTERY_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.femoralRGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="femoral_artery_l"
        baseColor={ARTERY_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.femoralLGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="great_saphenous_vein_r"
        baseColor={VEIN_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.saphenousRGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="great_saphenous_vein_l"
        baseColor={VEIN_COLOR}
        opacity={vasc.opacity}
        visible={vasc.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh geometry={geometries.saphenousLGeo}>
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      {/* ==================== ORGANS LAYER ==================== */}
      <InteractiveStructure
        id="brain"
        baseColor="#e5989b"
        opacity={org.opacity}
        visible={org.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.675, -0.005]}>
            <mesh position={[-0.025, 0, 0]} scale={[0.85, 0.95, 1.1]} castShadow>
              <sphereGeometry args={[0.048, 18, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.025, 0, 0]} scale={[0.85, 0.95, 1.1]} castShadow>
              <sphereGeometry args={[0.048, 18, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="heart"
        baseColor="#b91c1c"
        opacity={org.opacity}
        visible={org.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.022, 1.29, 0.032]} rotation={[0.15, 0, 0.35]} scale={[0.92, 1.2, 0.85]} castShadow>
            <sphereGeometry args={[0.042, 18, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="lungs"
        baseColor="#d4848e"
        opacity={org.opacity}
        visible={org.visible}
        {...shared}
        renderContent={(mat) => (
          <group position={[0, 1.305, 0.005]}>
            <mesh position={[-0.062, 0, 0]} scale={[0.78, 1.55, 0.85]} castShadow>
              <sphereGeometry args={[0.056, 18, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[0.064, 0.005, 0]} scale={[0.72, 1.5, 0.85]} castShadow>
              <sphereGeometry args={[0.054, 18, 16]} />
              <meshStandardMaterial {...mat} />
            </mesh>
          </group>
        )}
      />

      <InteractiveStructure
        id="liver"
        baseColor="#7c2d23"
        opacity={org.opacity}
        visible={org.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[-0.052, 1.13, 0.032]} rotation={[0, 0, 0.25]} scale={[1.25, 0.72, 0.8]} castShadow>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />

      <InteractiveStructure
        id="stomach"
        baseColor="#c97a63"
        opacity={org.opacity}
        visible={org.visible}
        {...shared}
        renderContent={(mat) => (
          <mesh position={[0.048, 1.11, 0.032]} rotation={[0.1, 0, -0.45]} scale={[0.9, 1.25, 0.75]} castShadow>
            <sphereGeometry args={[0.042, 16, 16]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )}
      />
    </group>
  );
}
