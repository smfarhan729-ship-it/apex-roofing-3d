import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getArchTexture } from '../textures/archTextures';

function SculpturalTree({
  position,
  scale = 1,
  variant = 0,
}: {
  position: [number, number, number];
  scale?: number;
  variant?: number;
}) {
  const leafColorA = variant === 0 ? '#4B643A' : variant === 1 ? '#3F5935' : '#586E41';
  const leafColorB = variant === 0 ? '#627E47' : variant === 1 ? '#4E6B40' : '#708A50';

  return (
    <group position={position} scale={scale}>
      {/* Tapered hardwood trunk */}
      <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.16, 0.28, 3.0, 8]} />
        <meshStandardMaterial color="#594332" roughness={0.92} />
      </mesh>
      {/* Multi-cluster sunlit canopy */}
      <mesh castShadow receiveShadow position={[0, 3.8, 0]}>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color={leafColorA} roughness={0.88} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.85, 3.25, 0.55]}>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color={leafColorB} roughness={0.88} />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.78, 3.35, -0.42]}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshStandardMaterial color={leafColorB} roughness={0.88} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.15, 4.95, -0.25]}>
        <icosahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial color={leafColorB} roughness={0.86} />
      </mesh>
    </group>
  );
}

function PathwayBollard({
  position,
  glowMatRef,
}: {
  position: [number, number, number];
  glowMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
}) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.34, 0]}>
        <boxGeometry args={[0.11, 0.68, 0.11]} />
        <meshStandardMaterial color="#232528" roughness={0.5} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[0.125, 0.12, 0.125]} />
        <meshStandardMaterial
          ref={glowMatRef}
          color="#FFF2D6"
          emissive="#FFB64D"
          emissiveIntensity={0.4}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function PropertyGrounds({
  lightingStateRef,
}: {
  lightingStateRef: React.MutableRefObject<{ windowGlow: number }>;
}) {
  const bollardMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const lightLRef = useRef<THREE.PointLight>(null);
  const lightRRef = useRef<THREE.PointLight>(null);

  const grass = useMemo(() => getArchTexture('grass'), []);
  const driveway = useMemo(() => getArchTexture('driveway'), []);

  const trees = useMemo(
    () => [
      { pos: [-12.5, 0, -4.5] as [number, number, number], s: 1.28, v: 0 },
      { pos: [-14.2, 0, 5.8] as [number, number, number], s: 1.05, v: 1 },
      { pos: [-9.2, 0, -11.8] as [number, number, number], s: 1.4, v: 2 },
      { pos: [14.5, 0, -3.5] as [number, number, number], s: 1.22, v: 0 },
      { pos: [13.2, 0, 8.2] as [number, number, number], s: 0.96, v: 2 },
      { pos: [5.5, 0, -14.2] as [number, number, number], s: 1.35, v: 1 },
      { pos: [-2.2, 0, -16.5] as [number, number, number], s: 1.12, v: 0 },
      { pos: [-18.5, 0, -13.0] as [number, number, number], s: 1.48, v: 1 },
    ],
    []
  );

  const hedges = useMemo(
    () => [
      [-6.8, 0.42, 4.1, 2.2],
      [-4.1, 0.42, 4.1, 2.1],
      [1.8, 0.42, 4.1, 2.4],
      [-6.8, 0.42, -4.2, 3.0],
      [8.9, 0.42, 1.5, 1.8],
      [9.4, 0.42, -2.5, 2.4],
    ],
    []
  );

  useFrame(() => {
    const g = lightingStateRef.current.windowGlow;
    if (bollardMatRef.current) {
      bollardMatRef.current.emissiveIntensity = Math.max(0.1, g * 1.15);
    }
    if (lightLRef.current) lightLRef.current.intensity = Math.max(0, (g - 0.3) * 4.5);
    if (lightRRef.current) lightRRef.current.intensity = Math.max(0, (g - 0.3) * 4.5);
  });

  return (
    <group>
      {/* Rolling Multi-Tone Sunlit Estate Grass Lawn */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          map={grass.map}
          bumpMap={grass.bumpMap}
          bumpScale={0.04}
          roughnessMap={grass.roughnessMap}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Limestone Flagstone Driveway leading to Double Garage */}
      <mesh receiveShadow position={[5.9, 0.025, 12.2]}>
        <boxGeometry args={[5.4, 0.05, 16.4]} />
        <meshStandardMaterial
          map={driveway.map}
          bumpMap={driveway.bumpMap}
          bumpScale={0.03}
          roughness={0.86}
        />
      </mesh>

      {/* Stepped Front Limestone Entry Walkway */}
      <mesh receiveShadow position={[-1.4, 0.025, 10.6]}>
        <boxGeometry args={[2.1, 0.05, 11.4]} />
        <meshStandardMaterial
          map={driveway.map}
          bumpMap={driveway.bumpMap}
          bumpScale={0.025}
          roughness={0.85}
          color="#DDD6CB"
        />
      </mesh>

      {/* Connecting Side Entry Courtyard */}
      <mesh receiveShadow position={[2.2, 0.025, 6.2]}>
        <boxGeometry args={[5.6, 0.05, 2.2]} />
        <meshStandardMaterial
          map={driveway.map}
          roughness={0.85}
          color="#DCD5CA"
        />
      </mesh>

      {/* Rear Luxury Limestone Terrace Patio */}
      <mesh receiveShadow position={[-1.2, 0.06, -5.6]}>
        <boxGeometry args={[9.4, 0.12, 4.4]} />
        <meshStandardMaterial
          map={driveway.map}
          roughness={0.82}
          color="#DED8CE"
        />
      </mesh>

      {/* Manicured Architectural Boxwood Hedges */}
      {hedges.map(([x, y, z, w], i) => (
        <mesh key={i} castShadow receiveShadow position={[x, y, z]}>
          <boxGeometry args={[w, 0.84, 0.92]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#3E5732' : '#4A663B'} roughness={0.92} />
        </mesh>
      ))}

      {/* Warm Architectural Pathway Bollard Lights */}
      <PathwayBollard position={[-2.75, 0, 7.6]} glowMatRef={bollardMatRef} />
      <PathwayBollard position={[-0.05, 0, 7.6]} glowMatRef={bollardMatRef} />
      <PathwayBollard position={[-2.75, 0, 11.8]} glowMatRef={bollardMatRef} />
      <PathwayBollard position={[-0.05, 0, 11.8]} glowMatRef={bollardMatRef} />
      <PathwayBollard position={[2.85, 0, 9.2]} glowMatRef={bollardMatRef} />
      <PathwayBollard position={[8.9, 0, 9.2]} glowMatRef={bollardMatRef} />

      <pointLight ref={lightLRef} position={[-1.4, 0.9, 9.6]} color="#FFBE6B" intensity={0} distance={10} decay={2} />
      <pointLight ref={lightRRef} position={[5.8, 0.9, 9.6]} color="#FFBE6B" intensity={0} distance={10} decay={2} />

      {/* Perimeter Sunlit Trees */}
      {trees.map((t, i) => (
        <SculpturalTree key={i} position={t.pos} scale={t.s} variant={t.v} />
      ))}
    </group>
  );
}
