import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { getProceduralPBR } from '../textures/proceduralMaps';
import { useInViewport } from '../../hooks/useInViewport';
import type { WeatherModeId } from '../../data/roofingData';

interface WeatherLabSceneProps {
  mode: WeatherModeId;
  dpr: [number, number];
  particleScale: number;
  reducedMotion: boolean;
}

const SLOPE_ANGLE = THREE.MathUtils.degToRad(24);
const CROSS_LEN = 5.4;
const CROSS_DEPTH = 2.6;

function roofSurfaceY(x: number): number {
  // Roof slopes down from left peak (-2.4, 1.05) to right eave (2.4, -1.08)
  const clamped = Math.max(-CROSS_LEN / 2, Math.min(CROSS_LEN / 2, x));
  return -Math.tan(SLOPE_ANGLE) * clamped + 0.12;
}

function CutawayRoof({ mode }: { mode: WeatherModeId }) {
  const outerMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pbr = useMemo(
    () => ({
      slate: getProceduralPBR('slate'),
      insulation: getProceduralPBR('insulation'),
      timber: getProceduralPBR('timber'),
    }),
    []
  );

  useFrame((_, delta) => {
    if (!outerMatRef.current) return;
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-3.5 * dt);

    // Subtle material response to active stress test
    const targetRough = mode === 'rain' ? 0.22 : mode === 'thermal' ? 0.35 : 0.68;
    const targetMetal = mode === 'rain' ? 0.55 : mode === 'thermal' ? 0.62 : 0.32;
    const targetEmissive = mode === 'thermal' ? 0.14 : 0;

    outerMatRef.current.roughness = THREE.MathUtils.lerp(outerMatRef.current.roughness, targetRough, alpha);
    outerMatRef.current.metalness = THREE.MathUtils.lerp(outerMatRef.current.metalness, targetMetal, alpha);
    outerMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      outerMatRef.current.emissiveIntensity,
      targetEmissive,
      alpha
    );
  });

  return (
    <group position={[0, 0.0, 0]}>
      {/* Inclined Cross-Section Core */}
      <group rotation={[0, 0, -SLOPE_ANGLE]}>
        {/* Outer Armored Shell */}
        <mesh castShadow receiveShadow position={[0, 0.09, 0]}>
          <boxGeometry args={[CROSS_LEN, 0.09, CROSS_DEPTH]} />
          <meshStandardMaterial
            ref={outerMatRef}
            map={pbr.slate.map}
            bumpMap={pbr.slate.bumpMap}
            bumpScale={0.015}
            roughness={0.68}
            metalness={0.32}
            color="#2E3540"
            emissive="#F59E0B"
            emissiveIntensity={0}
          />
        </mesh>

        {/* Raised Standing Ribs running down slope */}
        {[-0.95, -0.32, 0.32, 0.95].map((z, idx) => (
          <mesh key={idx} castShadow position={[0, 0.16, z]}>
            <boxGeometry args={[CROSS_LEN - 0.04, 0.06, 0.045]} />
            <meshStandardMaterial color="#596473" metalness={0.86} roughness={0.28} />
          </mesh>
        ))}

        {/* Amber Vapor-Open Membrane Datum Line */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[CROSS_LEN - 0.02, 0.028, CROSS_DEPTH - 0.02]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.5} metalness={0.3} emissive="#F59E0B" emissiveIntensity={0.22} />
        </mesh>

        {/* Ventilated Air Cavity Spacers */}
        {[-2.2, -1.1, 0, 1.1, 2.2].map((x, i) => (
          <mesh key={i} position={[x, -0.055, 0]}>
            <boxGeometry args={[0.1, 0.11, CROSS_DEPTH - 0.06]} />
            <meshStandardMaterial color="#707B8C" metalness={0.85} roughness={0.35} />
          </mesh>
        ))}

        {/* Rigid PIR Thermal Insulation Core */}
        <mesh receiveShadow position={[0, -0.22, 0]}>
          <boxGeometry args={[CROSS_LEN - 0.04, 0.22, CROSS_DEPTH - 0.04]} />
          <meshStandardMaterial
            map={pbr.insulation.map}
            bumpMap={pbr.insulation.bumpMap}
            bumpScale={0.01}
            roughness={0.82}
            color="#A38862"
          />
        </mesh>

        {/* Structural Timber Deck & Steel Fascia */}
        <mesh receiveShadow position={[0, -0.44, 0]}>
          <boxGeometry args={[CROSS_LEN, 0.22, CROSS_DEPTH]} />
          <meshStandardMaterial
            map={pbr.timber.map}
            roughness={0.78}
            color="#2E2620"
          />
        </mesh>

        {/* Concealed Box Gutter at Eave */}
        <group position={[CROSS_LEN / 2 + 0.12, -0.05, 0]}>
          <mesh>
            <boxGeometry args={[0.24, 0.18, CROSS_DEPTH + 0.04]} />
            <meshStandardMaterial color="#181C22" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.04, 0]} visible={mode === 'rain'}>
            <boxGeometry args={[0.16, 0.09, CROSS_DEPTH - 0.04]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.55} roughness={0.12} metalness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function WindParticles({ active, count, reducedMotion }: { active: boolean; count: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: -5.5 + (i / count) * 11,
      yOff: 0.2 + ((i * 73) % 100) / 38,
      z: (((i * 37) % 100) / 100 - 0.5) * 2.5,
      speed: 5.5 + ((i * 19) % 100) / 28,
      len: 0.55 + ((i * 53) % 100) / 130,
    }));
  }, [count]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !active) return;
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      s.x += s.speed * dt;
      if (s.x > 5.6) s.x = -5.6;

      const rY = roofSurfaceY(s.x);
      // Aerodynamic streamline deflection over slope + subtle leeward curl
      const lift = s.x > -2.8 && s.x < 2.8 ? Math.max(0.28, s.yOff * 0.85) : s.yOff * 0.9;
      const y = rY + lift + Math.sin(t * 4 + s.x * 1.1 + i) * 0.08 + (s.x > 2.4 ? Math.sin((s.x - 2.4) * 2.5) * 0.22 : 0);

      dummy.position.set(s.x, y, s.z);
      const slopeFollow = s.x > -2.6 && s.x < 2.4 ? -SLOPE_ANGLE * (1 / (0.65 + s.yOff)) : 0.08 * Math.sin(s.x * 1.4);
      dummy.rotation.set(0, 0, slopeFollow);
      dummy.scale.set(s.len, 0.018, 0.018);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#CBD5E1" transparent opacity={0.55} />
    </instancedMesh>
  );
}

function RainParticles({ active, count, reducedMotion }: { active: boolean; count: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (((i * 29) % 100) / 100 - 0.5) * 8.4,
      y: ((i * 61) % 100) / 18 - 1.5,
      z: (((i * 47) % 100) / 100 - 0.5) * 2.9,
      speed: 7.5 + ((i * 17) % 100) / 25,
    }));
  }, [count]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !active) return;
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      s.y -= s.speed * dt;
      s.x += s.speed * 0.24 * dt;

      const hitY = s.x > -2.7 && s.x < 2.7 ? roofSurfaceY(s.x) + 0.08 : -2.6;
      if (s.y < hitY) {
        s.y = 3.2 + (i % 7) * 0.22;
        s.x = (((i * 29 + Math.floor(s.speed * 10)) % 100) / 100 - 0.5) * 8.4;
      }

      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, 0, 0.24);
      dummy.scale.set(0.014, 0.48, 0.014);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#93C5FD" transparent opacity={0.5} />
    </instancedMesh>
  );
}

function HailParticles({ active, count, reducedMotion }: { active: boolean; count: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lastImpact = useRef({ x: 0, y: 0.2, z: 0, age: 1 });

  const stones = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (((i * 31) % 100) / 100 - 0.5) * 4.8,
      y: 1.5 + ((i * 59) % 100) / 22,
      z: (((i * 43) % 100) / 100 - 0.5) * 2.1,
      vx: 0.55,
      vy: -(3.6 + ((i * 13) % 100) / 38),
      radius: 0.055 + ((i * 7) % 10) * 0.004,
      bounced: false,
    }));
  }, [count]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !active) return;
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);

    for (let i = 0; i < count; i++) {
      const s = stones[i];
      s.vy -= 9.2 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const surfaceY = roofSurfaceY(s.x) + 0.14;
      if (Math.abs(s.x) < 2.65 && s.y <= surfaceY && s.vy < 0 && !s.bounced) {
        s.y = surfaceY;
        // Reflect roughly off roof normal
        s.vy = -s.vy * 0.52;
        s.vx = 1.85 + (i % 5) * 0.28;
        s.bounced = true;
        lastImpact.current = { x: s.x, y: surfaceY + 0.01, z: s.z, age: 0 };
      }

      if (s.y < -2.6 || s.x > 5.0) {
        s.x = (((i * 31 + Math.floor(lastImpact.current.age * 100)) % 100) / 100 - 0.5) * 4.6;
        s.y = 3.2 + (i % 9) * 0.35;
        s.vx = 0.45;
        s.vy = -(3.4 + (i % 4) * 0.55);
        s.bounced = false;
      }

      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(s.x * 2, s.y * 2, 0);
      dummy.scale.setScalar(s.radius);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Pulse amber telemetry ring at impact point
    if (ringRef.current) {
      lastImpact.current.age = Math.min(1, lastImpact.current.age + dt * 2.4);
      const a = lastImpact.current.age;
      ringRef.current.position.set(lastImpact.current.x, lastImpact.current.y, lastImpact.current.z);
      ringRef.current.rotation.set(-Math.PI / 2, 0, -SLOPE_ANGLE);
      ringRef.current.scale.setScalar(0.6 + a * 2.2);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - a) * 0.85);
    }
  });

  if (!active) return null;
  return (
    <>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.22} emissive="#94A3B8" emissiveIntensity={0.2} />
      </instancedMesh>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.1, 0.14, 24]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

function ThermalParticles({ active, count, reducedMotion }: { active: boolean; count: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const rays = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (((i * 23) % 100) / 100 - 0.5) * 4.4,
      z: (((i * 41) % 100) / 100 - 0.5) * 2.2,
      phase: (i / count) * 4.5,
      speed: 2.3 + (i % 5) * 0.35,
    }));
  }, [count]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !active) return;
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);

    for (let i = 0; i < count; i++) {
      const r = rays[i];
      r.phase = (r.phase + dt * r.speed) % 4.5;
      const surfaceY = roofSurfaceY(r.x) + 0.18;

      if (r.phase < 2.25) {
        // Incoming solar IR ray descending toward panel
        const dist = (2.25 - r.phase) * 1.15;
        dummy.position.set(r.x - dist * 0.35, surfaceY + dist, r.z);
        dummy.rotation.set(0, 0, -0.34);
        dummy.scale.set(0.025, 0.58, 0.025);
      } else {
        // Reflected infrared energy bouncing sharply upward off high-SRI coating
        const dist = (r.phase - 2.25) * 1.25;
        dummy.position.set(r.x + dist * 0.55, surfaceY + dist * 0.9, r.z);
        dummy.rotation.set(0, 0, 0.54);
        dummy.scale.set(0.02, 0.44, 0.02);
      }

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.72} />
    </instancedMesh>
  );
}

export function WeatherLabScene({ mode, dpr, particleScale, reducedMotion }: WeatherLabSceneProps) {
  const [containerRef, inView] = useInViewport<HTMLDivElement>('240px 0px');
  const counts = useMemo(
    () => ({
      wind: Math.max(40, Math.round(110 * particleScale)),
      rain: Math.max(180, Math.round(520 * particleScale)),
      hail: Math.max(18, Math.round(44 * particleScale)),
      thermal: Math.max(28, Math.round(68 * particleScale)),
    }),
    [particleScale]
  );

  return (
    <div ref={containerRef} className="relative w-full h-full canvas-scroll-safe">
      <Canvas
        shadows
        dpr={dpr}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0.4, 1.35, 7.2], fov: 36, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.24,
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <color attach="background" args={['#0B0C10']} />
        <fog attach="fog" args={['#0B0C10', 10, 22]} />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.8} position={[5, 6, 4]} scale={[8, 4, 1]} color="#FDE6C4" />
          <Lightformer form="rect" intensity={2.2} position={[-5, 4, -3]} scale={[8, 4, 1]} color="#CBD5E1" />
        </Environment>

        <ambientLight intensity={0.48} color="#CBD5E1" />
        <directionalLight position={[5, 7, 5]} intensity={2.8} color="#FFF3E0" castShadow />
        <directionalLight
          position={[-5, 3, -4]}
          intensity={1.9}
          color={mode === 'rain' ? '#60A5FA' : mode === 'thermal' ? '#F59E0B' : '#B6CCE8'}
        />

        <CutawayRoof mode={mode} />
        <WindParticles active={mode === 'wind'} count={counts.wind} reducedMotion={reducedMotion} />
        <RainParticles active={mode === 'rain'} count={counts.rain} reducedMotion={reducedMotion} />
        <HailParticles active={mode === 'hail'} count={counts.hail} reducedMotion={reducedMotion} />
        <ThermalParticles active={mode === 'thermal'} count={counts.thermal} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
