import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getProceduralPBR } from '../textures/proceduralMaps';
import { useInViewport } from '../../hooks/useInViewport';
import {
  createBarrelTileGeometry,
  createGableTriangleGeometry,
  createRidgeCapGeometry,
  createStandingSeamRibGeometry,
} from '../geometry/roofBuilders';
import type { LightingPresetId, RoofMaterialId } from '../../data/roofingData';

interface ConfiguratorRoofSceneProps {
  material: RoofMaterialId;
  pitchDeg: number;
  lighting: LightingPresetId;
  dpr: [number, number];
  reducedMotion: boolean;
  orbitInteractive: boolean;
  isTouch: boolean;
}

const ROOF_WIDTH = 4.6;
const HALF_SPAN = 1.95; // horizontal half-span of gable walls
const EAVE_OVERHANG = 0.28;
const HOUSE_HEIGHT = 1.15;

interface LightingTargets {
  bg: THREE.Color;
  fog: THREE.Color;
  keyColor: THREE.Color;
  keyPos: THREE.Vector3;
  keyInt: number;
  fillColor: THREE.Color;
  fillInt: number;
  ambInt: number;
  rimInt: number;
  rimColor: THREE.Color;
  soffitGlow: number;
}

const PRESET_MAP: Record<LightingPresetId, LightingTargets> = {
  golden: {
    bg: new THREE.Color('#14110E'),
    fog: new THREE.Color('#14110E'),
    keyColor: new THREE.Color('#FFC482'),
    keyPos: new THREE.Vector3(7.5, 3.2, 4.8),
    keyInt: 3.1,
    fillColor: new THREE.Color('#6C8CB8'),
    fillInt: 1.05,
    ambInt: 0.28,
    rimInt: 1.9,
    rimColor: new THREE.Color('#F59E0B'),
    soffitGlow: 0.25,
  },
  storm: {
    bg: new THREE.Color('#0E1217'),
    fog: new THREE.Color('#0E1217'),
    keyColor: new THREE.Color('#A8BED6'),
    keyPos: new THREE.Vector3(-2, 9, 3),
    keyInt: 1.85,
    fillColor: new THREE.Color('#536B88'),
    fillInt: 1.5,
    ambInt: 0.42,
    rimInt: 0.85,
    rimColor: new THREE.Color('#94A3B8'),
    soffitGlow: 0.1,
  },
  night: {
    bg: new THREE.Color('#07080C'),
    fog: new THREE.Color('#07080C'),
    keyColor: new THREE.Color('#7C9AC9'),
    keyPos: new THREE.Vector3(-5, 6.5, -5.5),
    keyInt: 1.35,
    fillColor: new THREE.Color('#2D3F5C'),
    fillInt: 0.48,
    ambInt: 0.14,
    rimInt: 2.2,
    rimColor: new THREE.Color('#F59E0B'),
    soffitGlow: 2.1,
  },
};

function DynamicLighting({ lighting, soffitMatRef }: { lighting: LightingPresetId; soffitMatRef: React.RefObject<THREE.MeshStandardMaterial | null> }) {
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const nightSpotL = useRef<THREE.PointLight>(null);
  const nightSpotR = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-4.0 * dt);
    const target = PRESET_MAP[lighting];

    if (bgRef.current) bgRef.current.lerp(target.bg, alpha);
    if (fogRef.current) fogRef.current.color.lerp(target.fog, alpha);
    if (keyRef.current) {
      keyRef.current.color.lerp(target.keyColor, alpha);
      keyRef.current.position.lerp(target.keyPos, alpha);
      keyRef.current.intensity = THREE.MathUtils.lerp(keyRef.current.intensity, target.keyInt, alpha);
    }
    if (fillRef.current) {
      fillRef.current.color.lerp(target.fillColor, alpha);
      fillRef.current.intensity = THREE.MathUtils.lerp(fillRef.current.intensity, target.fillInt, alpha);
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(target.rimColor, alpha);
      rimRef.current.intensity = THREE.MathUtils.lerp(rimRef.current.intensity, target.rimInt, alpha);
    }
    if (ambRef.current) {
      ambRef.current.intensity = THREE.MathUtils.lerp(ambRef.current.intensity, target.ambInt, alpha);
    }
    if (soffitMatRef.current) {
      soffitMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        soffitMatRef.current.emissiveIntensity,
        target.soffitGlow,
        alpha
      );
    }
    const pInt = lighting === 'night' ? 3.8 : lighting === 'golden' ? 0.6 : 0.15;
    if (nightSpotL.current) nightSpotL.current.intensity = THREE.MathUtils.lerp(nightSpotL.current.intensity, pInt, alpha);
    if (nightSpotR.current) nightSpotR.current.intensity = THREE.MathUtils.lerp(nightSpotR.current.intensity, pInt, alpha);
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#14110E']} />
      <fog ref={fogRef} attach="fog" args={['#14110E', 10, 24]} />
      <ambientLight ref={ambRef} intensity={0.28} color="#CBD5E1" />
      <directionalLight
        ref={keyRef}
        position={[7.5, 3.2, 4.8]}
        intensity={3.1}
        color="#FFC482"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={fillRef} position={[-6, 4.5, 2]} intensity={1.05} color="#6C8CB8" />
      <directionalLight ref={rimRef} position={[0, 3.5, -7]} intensity={1.9} color="#F59E0B" />
      <pointLight ref={nightSpotL} position={[-1.4, -0.02, 1.9]} color="#F59E0B" intensity={0.6} distance={5} decay={2} />
      <pointLight ref={nightSpotR} position={[1.4, -0.02, -1.9]} color="#F59E0B" intensity={0.6} distance={5} decay={2} />
    </>
  );
}

function SlopeCourses({
  material,
  slopeLength,
  dropProgress,
}: {
  material: RoofMaterialId;
  slopeLength: number;
  dropProgress: React.RefObject<number>;
}) {
  const coursesRef = useRef<THREE.Group>(null);

  const pbr = useMemo(() => {
    return {
      slate: getProceduralPBR('slate'),
      zinc: getProceduralPBR('zinc'),
      terracotta: getProceduralPBR('terracotta'),
      composite: getProceduralPBR('composite'),
    };
  }, []);

  const barrelGeo = useMemo(() => createBarrelTileGeometry(0.115, 0.02, 0.44), []);
  const seamRibGeo = useMemo(() => createStandingSeamRibGeometry(slopeLength, 0.036, 0.068), [slopeLength]);

  useEffect(() => {
    return () => {
      barrelGeo.dispose();
    };
  }, [barrelGeo]);

  useEffect(() => {
    return () => {
      seamRibGeo.dispose();
    };
  }, [seamRibGeo]);

  // Animate weighted drop-in transition on material change
  useFrame(() => {
    const grp = coursesRef.current;
    if (!grp) return;
    const p = dropProgress.current ?? 1;
    const count = grp.children.length;
    for (let i = 0; i < count; i++) {
      const child = grp.children[i];
      const stagger = (i / Math.max(1, count)) * 0.42;
      const localP = THREE.MathUtils.clamp((p - stagger) / (1 - stagger + 0.001), 0, 1);
      // Slight heavy overshoot cubic settle
      const eased = 1 - Math.pow(1 - localP, 3.6);
      const lift = (1 - eased) * 0.72;
      child.position.y = (child.userData.baseY ?? 0) + lift;
      child.scale.setScalar(0.94 + eased * 0.06);
    }
  });

  if (material === 'zinc') {
    const ribCount = 12;
    const xs = Array.from({ length: ribCount }, (_, i) => -ROOF_WIDTH / 2 + 0.1 + (i / (ribCount - 1)) * (ROOF_WIDTH - 0.2));
    return (
      <group ref={coursesRef}>
        <mesh castShadow receiveShadow userData={{ baseY: 0.015 }} position={[0, 0.015, 0]}>
          <boxGeometry args={[ROOF_WIDTH, 0.034, slopeLength]} />
          <meshStandardMaterial
            map={pbr.zinc.map}
            bumpMap={pbr.zinc.bumpMap}
            bumpScale={0.012}
            roughnessMap={pbr.zinc.roughnessMap}
            metalness={0.9}
            roughness={0.28}
            color="#5A6472"
          />
        </mesh>
        {xs.map((x, idx) => (
          <mesh key={idx} geometry={seamRibGeo} castShadow receiveShadow userData={{ baseY: 0.06 }} position={[x, 0.06, 0]}>
            <meshStandardMaterial color="#707B8C" metalness={0.92} roughness={0.24} />
          </mesh>
        ))}
      </group>
    );
  }

  if (material === 'terracotta') {
    const rows = Math.max(5, Math.round(slopeLength / 0.36));
    const cols = 16;
    const colW = ROOF_WIDTH / cols;
    const rowStep = slopeLength / rows;
    return (
      <group ref={coursesRef}>
        {Array.from({ length: rows }, (_, r) => {
          const z = -slopeLength / 2 + rowStep * (r + 0.5);
          const baseY = 0.045 + r * 0.006;
          return (
            <group key={r} userData={{ baseY }} position={[0, baseY, z]}>
              {Array.from({ length: cols }, (_, c) => {
                const x = -ROOF_WIDTH / 2 + colW * (c + 0.5);
                return (
                  <mesh key={c} geometry={barrelGeo} castShadow receiveShadow position={[x, 0, 0]} rotation={[0.04, 0, 0]}>
                    <meshStandardMaterial
                      map={pbr.terracotta.map}
                      bumpMap={pbr.terracotta.bumpMap}
                      bumpScale={0.018}
                      roughnessMap={pbr.terracotta.roughnessMap}
                      roughness={0.82}
                      metalness={0.04}
                      color={((r + c) % 3 === 0) ? '#8B3A29' : '#712B1E'}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      </group>
    );
  }

  // Slate & Matte Obsidian Composite use crisp overlapping architectural courses
  const isComposite = material === 'composite';
  const rows = isComposite ? 7 : 6;
  const cols = isComposite ? 9 : 8;
  const rowStep = slopeLength / rows;
  const colW = ROOF_WIDTH / cols;
  const texSet = isComposite ? pbr.composite : pbr.slate;

  return (
    <group ref={coursesRef}>
      {Array.from({ length: rows }, (_, r) => {
        const z = -slopeLength / 2 + rowStep * (r + 0.5);
        const offset = r % 2 === 0 ? 0 : colW * 0.45;
        const baseY = 0.025 + r * 0.006;
        return (
          <group key={r} userData={{ baseY }} position={[0, baseY, z]}>
            {Array.from({ length: cols }, (_, c) => {
              const rawX = -ROOF_WIDTH / 2 + colW * (c + 0.5) + offset;
              const x = rawX > ROOF_WIDTH / 2 - colW * 0.25 ? rawX - ROOF_WIDTH : rawX;
              return (
                <mesh
                  key={c}
                  castShadow
                  receiveShadow
                  position={[x, 0, 0]}
                  rotation={[-0.032, 0, 0]}
                >
                  <boxGeometry args={[colW - 0.014, isComposite ? 0.028 : 0.024, rowStep + 0.04]} />
                  <meshStandardMaterial
                    map={texSet.map}
                    bumpMap={texSet.bumpMap}
                    bumpScale={isComposite ? 0.02 : 0.018}
                    roughnessMap={texSet.roughnessMap}
                    roughness={isComposite ? 0.8 : 0.72}
                    metalness={isComposite ? 0.14 : 0.2}
                    color={
                      isComposite
                        ? (r + c) % 2 === 0
                          ? '#191C22'
                          : '#20242B'
                        : (r + c) % 3 === 0
                          ? '#333944'
                          : '#262B33'
                    }
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

function ArchitecturalPavilion({
  material,
  pitchDeg,
  reducedMotion,
  soffitMatRef,
}: {
  material: RoofMaterialId;
  pitchDeg: number;
  reducedMotion: boolean;
  soffitMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
}) {
  const dropProgress = useRef(1);
  const prevMaterial = useRef<RoofMaterialId>(material);

  useEffect(() => {
    if (prevMaterial.current !== material) {
      dropProgress.current = reducedMotion ? 1 : 0;
      prevMaterial.current = material;
    }
  }, [material, reducedMotion]);

  useFrame((_, delta) => {
    if (dropProgress.current < 1) {
      const dt = Math.min(delta, 0.05);
      dropProgress.current = Math.min(1, dropProgress.current + dt * 1.18);
    }
  });

  const pitchRad = THREE.MathUtils.degToRad(pitchDeg);
  const runTotal = HALF_SPAN + EAVE_OVERHANG;
  const slopeLen = runTotal / Math.cos(pitchRad);
  const ridgeY = Math.tan(pitchRad) * HALF_SPAN;
  const slopeCenterZ = Math.cos(pitchRad) * (slopeLen / 2);
  const slopeCenterY = ridgeY - Math.sin(pitchRad) * (slopeLen / 2) + 0.08;

  const ridgeCapGeo = useMemo(() => createRidgeCapGeometry(ROOF_WIDTH + 0.14, 0.3, 0.1), []);
  const gableGeo = useMemo(() => createGableTriangleGeometry(HALF_SPAN, pitchRad, 0.16), [pitchRad]);

  useEffect(() => () => ridgeCapGeo.dispose(), [ridgeCapGeo]);
  useEffect(() => () => gableGeo.dispose(), [gableGeo]);

  const ridgeColor =
    material === 'terracotta'
      ? '#6D2C1F'
      : material === 'zinc'
        ? '#586270'
        : material === 'composite'
          ? '#16181E'
          : '#252931';

  return (
    <group position={[0, -0.35, 0]}>
      {/* Architectural Obsidian Concrete Base Plinth */}
      <mesh receiveShadow position={[0, -HOUSE_HEIGHT - 0.14, 0]}>
        <boxGeometry args={[ROOF_WIDTH + 1.4, 0.24, HALF_SPAN * 2 + 1.3]} />
        <meshStandardMaterial color="#141519" roughness={0.86} metalness={0.1} />
      </mesh>

      {/* Main Architectural Volume (Dark board-formed concrete + recessed warm glazing) */}
      <mesh castShadow receiveShadow position={[0, -HOUSE_HEIGHT / 2 - 0.01, 0]}>
        <boxGeometry args={[ROOF_WIDTH - 0.42, HOUSE_HEIGHT, HALF_SPAN * 2 - 0.12]} />
        <meshStandardMaterial color="#1B1D23" roughness={0.82} metalness={0.12} />
      </mesh>

      {/* Warm Recessed Architectural Glazing Strip */}
      <mesh position={[0, -HOUSE_HEIGHT * 0.56, HALF_SPAN - 0.05]}>
        <boxGeometry args={[ROOF_WIDTH - 0.95, HOUSE_HEIGHT * 0.62, 0.04]} />
        <meshStandardMaterial color="#1A1510" emissive="#D97706" emissiveIntensity={0.22} roughness={0.14} metalness={0.72} />
      </mesh>
      <mesh position={[0, -HOUSE_HEIGHT * 0.56, -(HALF_SPAN - 0.05)]}>
        <boxGeometry args={[ROOF_WIDTH - 0.95, HOUSE_HEIGHT * 0.62, 0.04]} />
        <meshStandardMaterial color="#1A1510" emissive="#D97706" emissiveIntensity={0.16} roughness={0.14} metalness={0.72} />
      </mesh>

      {/* Dynamic Gable End Triangular Walls */}
      <mesh
        geometry={gableGeo}
        castShadow
        receiveShadow
        position={[ROOF_WIDTH / 2 - 0.29, -0.02, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <meshStandardMaterial color="#1C1E24" roughness={0.8} metalness={0.14} />
      </mesh>
      <mesh
        geometry={gableGeo}
        castShadow
        receiveShadow
        position={[-(ROOF_WIDTH / 2 - 0.29), -0.02, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <meshStandardMaterial color="#1C1E24" roughness={0.8} metalness={0.14} />
      </mesh>

      {/* Linear Architectural Soffit Uplight Strips (glow strongly in Night preset) */}
      <mesh position={[0, -0.025, HALF_SPAN + 0.04]}>
        <boxGeometry args={[ROOF_WIDTH - 0.3, 0.024, 0.04]} />
        <meshStandardMaterial
          ref={soffitMatRef}
          color="#FDE68A"
          emissive="#F59E0B"
          emissiveIntensity={0.25}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -0.025, -(HALF_SPAN + 0.04)]}>
        <boxGeometry args={[ROOF_WIDTH - 0.3, 0.024, 0.04]} />
        <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={0.25} />
      </mesh>

      {/* Front Roof Slope */}
      <group position={[0, slopeCenterY, slopeCenterZ]} rotation={[pitchRad, 0, 0]}>
        {/* Sub-deck */}
        <mesh castShadow receiveShadow position={[0, -0.035, 0]}>
          <boxGeometry args={[ROOF_WIDTH + 0.02, 0.065, slopeLen + 0.02]} />
          <meshStandardMaterial color="#121418" roughness={0.68} metalness={0.45} />
        </mesh>
        {/* Concealed perimeter gutter */}
        <mesh position={[0, -0.045, slopeLen / 2 + 0.03]}>
          <boxGeometry args={[ROOF_WIDTH + 0.06, 0.07, 0.06]} />
          <meshStandardMaterial color="#1D2028" metalness={0.85} roughness={0.3} />
        </mesh>
        <SlopeCourses material={material} slopeLength={slopeLen} dropProgress={dropProgress} />
      </group>

      {/* Rear Roof Slope */}
      <group position={[0, slopeCenterY, -slopeCenterZ]} rotation={[-pitchRad, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, -0.035, 0]}>
          <boxGeometry args={[ROOF_WIDTH + 0.02, 0.065, slopeLen + 0.02]} />
          <meshStandardMaterial color="#121418" roughness={0.68} metalness={0.45} />
        </mesh>
        <mesh position={[0, -0.045, -(slopeLen / 2 + 0.03)]}>
          <boxGeometry args={[ROOF_WIDTH + 0.06, 0.07, 0.06]} />
          <meshStandardMaterial color="#1D2028" metalness={0.85} roughness={0.3} />
        </mesh>
        <group rotation={[0, Math.PI, 0]}>
          <SlopeCourses material={material} slopeLength={slopeLen} dropProgress={dropProgress} />
        </group>
      </group>

      {/* Ridge Cap */}
      <mesh geometry={ridgeCapGeo} castShadow receiveShadow position={[0, ridgeY + 0.145, 0]}>
        <meshStandardMaterial
          color={ridgeColor}
          metalness={material === 'zinc' ? 0.9 : 0.35}
          roughness={material === 'zinc' ? 0.25 : 0.58}
        />
      </mesh>
    </group>
  );
}

export function ConfiguratorRoofScene({
  material,
  pitchDeg,
  lighting,
  dpr,
  reducedMotion,
  orbitInteractive,
  isTouch,
}: ConfiguratorRoofSceneProps) {
  const soffitMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const [containerRef, inView] = useInViewport<HTMLDivElement>('240px 0px');
  const canOrbit = !isTouch || orbitInteractive;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${canOrbit ? 'canvas-orbit-active' : 'canvas-scroll-safe'}`}
    >
      <Canvas
        shadows
        dpr={dpr}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [5.9, 3.3, 6.8], fov: 35, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.28,
        }}
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: canOrbit ? 'auto' : 'none',
        }}
      >
        <DynamicLighting lighting={lighting} soffitMatRef={soffitMatRef} />

        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3.2} position={[7, 5, 5]} rotation={[0, -Math.PI / 3, 0]} scale={[9, 4.5, 1]} color="#FFE2B8" />
          <Lightformer form="rect" intensity={2.4} position={[-7, 5, -4]} rotation={[0, Math.PI / 1.4, 0]} scale={[9, 5, 1]} color="#A8C4E6" />
          <Lightformer form="ring" intensity={1.6} position={[0, 9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#F1F5F9" />
        </Environment>

        <ArchitecturalPavilion
          material={material}
          pitchDeg={pitchDeg}
          reducedMotion={reducedMotion}
          soffitMatRef={soffitMatRef}
        />

        <ContactShadows
          position={[0, -1.62, 0]}
          opacity={0.55}
          scale={12}
          blur={2.2}
          far={4}
          color="#000000"
        />

        <OrbitControls
          enabled={canOrbit}
          enablePan={false}
          enableZoom={!isTouch || orbitInteractive}
          enableDamping
          dampingFactor={0.055}
          minDistance={4.8}
          maxDistance={12.5}
          minPolarAngle={0.38}
          maxPolarAngle={Math.PI / 2 - 0.08}
          target={[0, 0.05, 0]}
        />
      </Canvas>
    </div>
  );
}
