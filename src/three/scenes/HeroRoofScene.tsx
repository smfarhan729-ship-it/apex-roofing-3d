import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { getProceduralPBR } from '../textures/proceduralMaps';
import { createRidgeCapGeometry, createStandingSeamRibGeometry } from '../geometry/roofBuilders';
import { useInViewport } from '../../hooks/useInViewport';
import type { ParallaxRef } from '../../hooks/usePointerParallax';

interface HeroRoofSceneProps {
  exploded: boolean;
  dpr: [number, number];
  reducedMotion: boolean;
  isMobile: boolean;
  parallaxRef: ParallaxRef;
}

const SLAB_W = 4.3;
const SLAB_D = 3.1;
const HALF_D = SLAB_D / 2;
const PITCH = THREE.MathUtils.degToRad(26);
const SLOPE_LEN = 2.02;

function RoofAssembly({
  exploded,
  reducedMotion,
  parallaxRef,
}: {
  exploded: boolean;
  reducedMotion: boolean;
  parallaxRef: ParallaxRef;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const battenRef = useRef<THREE.Group>(null);
  const membraneRef = useRef<THREE.Group>(null);
  const insulationRef = useRef<THREE.Group>(null);
  const structureRef = useRef<THREE.Group>(null);
  const guidesRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const textures = useMemo(() => {
    return {
      slate: getProceduralPBR('slate'),
      zinc: getProceduralPBR('zinc'),
      timber: getProceduralPBR('timber'),
      membrane: getProceduralPBR('membrane'),
      insulation: getProceduralPBR('insulation'),
    };
  }, []);

  const ridgeGeo = useMemo(() => createRidgeCapGeometry(SLAB_W + 0.14, 0.32, 0.11), []);
  const ribGeo = useMemo(() => createStandingSeamRibGeometry(SLOPE_LEN, 0.032, 0.062), []);

  // Precompute staggered slate tiles for front slope & clean standing-seam panels for rear slope
  const slateTiles = useMemo(() => {
    const tiles: { x: number; z: number; y: number; tilt: number }[] = [];
    const rows = 5;
    const cols = 8;
    const tw = SLAB_W / cols;
    const td = SLOPE_LEN / rows;
    for (let r = 0; r < rows; r++) {
      const zCenter = -SLOPE_LEN / 2 + td * (r + 0.5);
      const yLift = r * 0.008;
      const offset = r % 2 === 0 ? 0 : tw * 0.5;
      for (let c = 0; c < cols; c++) {
        let x = -SLAB_W / 2 + tw * (c + 0.5) + offset;
        if (x > SLAB_W / 2 - 0.12) x = -SLAB_W / 2 + tw * 0.25;
        tiles.push({ x, z: zCenter, y: 0.035 + yLift, tilt: 0.035 });
      }
    }
    return tiles;
  }, []);

  const ribXPositions = useMemo(() => {
    const count = 11;
    const xs: number[] = [];
    for (let i = 0; i < count; i++) {
      xs.push(-SLAB_W / 2 + 0.12 + (i / (count - 1)) * (SLAB_W - 0.24));
    }
    return xs;
  }, []);

  const rafterXPositions = useMemo(() => {
    const count = 6;
    const xs: number[] = [];
    for (let i = 0; i < count; i++) {
      xs.push(-SLAB_W / 2 + 0.18 + (i / (count - 1)) * (SLAB_W - 0.36));
    }
    return xs;
  }, []);

  useEffect(() => {
    return () => {
      ridgeGeo.dispose();
      ribGeo.dispose();
    };
  }, [ridgeGeo, ribGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetExp = exploded ? 1 : 0;
    const speed = reducedMotion ? 16 : 3.2;
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetExp, 1 - Math.exp(-speed * dt));
    const e = progressRef.current;

    // Smooth vertical layer separation along local Y
    if (outerRef.current) outerRef.current.position.y = e * 1.48;
    if (battenRef.current) battenRef.current.position.y = e * 0.84;
    if (membraneRef.current) membraneRef.current.position.y = e * 0.26;
    if (insulationRef.current) insulationRef.current.position.y = e * -0.34;
    if (structureRef.current) structureRef.current.position.y = e * -0.98;

    // Subtle precision datum guide rails appear when exploded
    if (guidesRef.current) {
      guidesRef.current.visible = e > 0.04;
      guidesRef.current.scale.y = Math.max(0.01, e);
      guidesRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = e * 0.42;
      });
    }

    // Whole assembly pointer/gyro parallax + architectural slow breathing float
    if (rootRef.current) {
      const t = state.clock.getElapsedTime();
      const idleRotY = reducedMotion ? 0 : Math.sin(t * 0.28) * 0.08;
      const idleFloatY = reducedMotion ? 0 : Math.sin(t * 0.65) * 0.07;

      const targetRotY = -0.52 + idleRotY + parallaxRef.current.x * 0.24;
      const targetRotX = 0.26 - parallaxRef.current.y * 0.14;

      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 1 - Math.exp(-4.5 * dt));
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 1 - Math.exp(-4.5 * dt));
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        (exploded ? 0.05 : -0.1) + idleFloatY,
        1 - Math.exp(-4.5 * dt)
      );
    }
  });

  const slopeCenterZ = Math.cos(PITCH) * (SLOPE_LEN / 2);
  const slopeCenterY = Math.sin(PITCH) * (SLOPE_LEN / 2);

  return (
    <group ref={rootRef} position={[0.45, -0.1, 0]} rotation={[0.26, -0.52, 0]}>
      {/* Vertical datum alignment guides (visible when exploded) */}
      <group ref={guidesRef} visible={false}>
        {[
          [-SLAB_W / 2 + 0.05, -1.6],
          [SLAB_W / 2 - 0.05, -1.6],
          [-SLAB_W / 2 + 0.05, 1.6],
          [SLAB_W / 2 - 0.05, 1.6],
        ].map(([x, z], idx) => (
          <mesh key={idx} position={[x, 0.25, z]}>
            <cylinderGeometry args={[0.005, 0.005, 2.55, 6]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0} />
          </mesh>
        ))}
      </group>

      {/* L-05: Architectural Outer Shell (Staggered Slate + Standing-Seam Titanium Zinc) */}
      <group ref={outerRef}>
        {/* Front Slope: Hand-split staggered obsidian slate */}
        <group position={[0, slopeCenterY - 0.14, slopeCenterZ]} rotation={[PITCH, 0, 0]}>
          {/* Backing flashing */}
          <mesh receiveShadow castShadow position={[0, 0, 0]}>
            <boxGeometry args={[SLAB_W, 0.025, SLOPE_LEN]} />
            <meshStandardMaterial color="#1E232B" roughness={0.6} metalness={0.5} />
          </mesh>
          {slateTiles.map((tile, i) => (
            <mesh
              key={i}
              castShadow
              receiveShadow
              position={[tile.x, tile.y, tile.z]}
              rotation={[-tile.tilt, 0, 0]}
            >
              <boxGeometry args={[SLAB_W / 8 - 0.018, 0.026, SLOPE_LEN / 5 - 0.02]} />
              <meshStandardMaterial
                map={textures.slate.map}
                bumpMap={textures.slate.bumpMap}
                bumpScale={0.02}
                roughnessMap={textures.slate.roughnessMap}
                roughness={0.62}
                metalness={0.28}
                color={i % 3 === 0 ? '#4B5565' : i % 2 === 0 ? '#3E4756' : '#586477'}
              />
            </mesh>
          ))}
          {/* Anodized amber micro trim along eave drip edge */}
          <mesh position={[0, 0.008, SLOPE_LEN / 2 + 0.012]}>
            <boxGeometry args={[SLAB_W + 0.06, 0.044, 0.024]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.75} roughness={0.25} emissive="#F59E0B" emissiveIntensity={0.32} />
          </mesh>
        </group>

        {/* Rear Slope: Standing-Seam Titanium Zinc */}
        <group position={[0, slopeCenterY - 0.14, -slopeCenterZ]} rotation={[-PITCH, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[SLAB_W, 0.032, SLOPE_LEN]} />
            <meshStandardMaterial
              map={textures.zinc.map}
              bumpMap={textures.zinc.bumpMap}
              bumpScale={0.014}
              roughnessMap={textures.zinc.roughnessMap}
              roughness={0.28}
              metalness={0.9}
              color="#7A8698"
            />
          </mesh>
          {ribXPositions.map((x, idx) => (
            <mesh key={idx} geometry={ribGeo} castShadow receiveShadow position={[x, 0.044, 0]}>
              <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.22} />
            </mesh>
          ))}
        </group>

        {/* Precision Ridge Cap */}
        <mesh
          geometry={ridgeGeo}
          castShadow
          receiveShadow
          position={[0, Math.sin(PITCH) * SLOPE_LEN - 0.08, 0]}
        >
          <meshStandardMaterial color="#4B5563" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>

      {/* L-04: Ventilated Counter-Batten & Anodized Rail Grid */}
      <group ref={battenRef}>
        {[1, -1].map((side) => (
          <group
            key={side}
            position={[0, slopeCenterY - 0.24, side * slopeCenterZ]}
            rotation={[side * PITCH, 0, 0]}
          >
            {/* Horizontal aluminum purlin rails */}
            {[-0.78, -0.26, 0.26, 0.78].map((z, idx) => (
              <mesh key={idx} castShadow position={[0, 0, z]}>
                <boxGeometry args={[SLAB_W - 0.06, 0.038, 0.055]} />
                <meshStandardMaterial color="#A8B3C2" metalness={0.85} roughness={0.3} />
              </mesh>
            ))}
            {/* Vertical dark glulam counter-battens */}
            {rafterXPositions.map((x, idx) => (
              <mesh key={idx} castShadow position={[x, -0.028, 0]}>
                <boxGeometry args={[0.06, 0.042, SLOPE_LEN - 0.06]} />
                <meshStandardMaterial color="#6A5340" roughness={0.78} metalness={0.05} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* L-03: Vapor-Open Hydrostatic Membrane */}
      <group ref={membraneRef}>
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[0, slopeCenterY - 0.32, side * slopeCenterZ]}
            rotation={[side * PITCH, 0, 0]}
            receiveShadow
          >
            <boxGeometry args={[SLAB_W - 0.02, 0.018, SLOPE_LEN - 0.02]} />
            <meshStandardMaterial
              map={textures.membrane.map}
              bumpMap={textures.membrane.bumpMap}
              bumpScale={0.008}
              roughness={0.78}
              metalness={0.16}
              color="#2A3442"
            />
          </mesh>
        ))}
      </group>

      {/* L-02: Rigid PIR Thermal Insulation Core */}
      <group ref={insulationRef}>
        {[1, -1].map((side) => (
          <mesh
            key={side}
            castShadow
            receiveShadow
            position={[0, slopeCenterY - 0.44, side * slopeCenterZ]}
            rotation={[side * PITCH, 0, 0]}
          >
            <boxGeometry args={[SLAB_W - 0.08, 0.12, SLOPE_LEN - 0.06]} />
            <meshStandardMaterial
              map={textures.insulation.map}
              bumpMap={textures.insulation.bumpMap}
              bumpScale={0.01}
              roughness={0.72}
              metalness={0.22}
              color="#CAA97E"
            />
          </mesh>
        ))}
      </group>

      {/* L-01: Engineered Structural Truss & Deck */}
      <group ref={structureRef}>
        {[1, -1].map((side) => (
          <group
            key={side}
            position={[0, slopeCenterY - 0.56, side * slopeCenterZ]}
            rotation={[side * PITCH, 0, 0]}
          >
            {/* Acoustic deck sheathing */}
            <mesh castShadow receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[SLAB_W, 0.04, SLOPE_LEN]} />
              <meshStandardMaterial
                map={textures.timber.map}
                bumpMap={textures.timber.bumpMap}
                bumpScale={0.014}
                roughness={0.74}
                color="#5A4636"
              />
            </mesh>
            {/* Engineered rafters */}
            {rafterXPositions.map((x, idx) => (
              <mesh key={idx} castShadow position={[x, -0.09, 0]}>
                <boxGeometry args={[0.09, 0.2, SLOPE_LEN - 0.04]} />
                <meshStandardMaterial color="#3E3229" roughness={0.78} metalness={0.08} />
              </mesh>
            ))}
            {/* Steel fascia beam */}
            <mesh position={[0, -0.06, side * (SLOPE_LEN / 2)]}>
              <boxGeometry args={[SLAB_W + 0.04, 0.22, 0.055]} />
              <meshStandardMaterial color="#2C313C" metalness={0.8} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Horizontal structural steel tie-beams connecting eaves */}
        {rafterXPositions.map((x, idx) => (
          <mesh key={idx} position={[x, -0.68, 0]} castShadow>
            <boxGeometry args={[0.06, 0.08, HALF_D * 2.28]} />
            <meshStandardMaterial color="#313743" metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
        {/* Steel ridge spine */}
        <mesh position={[0, Math.sin(PITCH) * SLOPE_LEN - 0.62, 0]}>
          <boxGeometry args={[SLAB_W, 0.16, 0.1]} />
          <meshStandardMaterial color="#343A46" metalness={0.88} roughness={0.28} />
        </mesh>
      </group>
    </group>
  );
}

export function HeroRoofScene({
  exploded,
  dpr,
  reducedMotion,
  isMobile,
  parallaxRef,
}: HeroRoofSceneProps) {
  const [containerRef, inView] = useInViewport<HTMLDivElement>('180px 0px');

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full canvas-scroll-safe">
      <Canvas
        shadows
        dpr={dpr}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: isMobile ? [0, 1.8, 10.2] : [-0.6, 1.65, 7.6], fov: isMobile ? 42 : 34, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.32,
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <color attach="background" args={['#09090B']} />
        <fog attach="fog" args={['#09090B', 12, 26]} />

        {/* Procedural Studio Environment — zero external HDRI fetches */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3.4} position={[6, 6, 4]} rotation={[0, -Math.PI / 3, 0]} scale={[9, 4.5, 1]} color="#FDE6C4" />
          <Lightformer form="rect" intensity={2.6} position={[-6, 4, -4]} rotation={[0, Math.PI / 1.5, 0]} scale={[10, 5, 1]} color="#B6CCE8" />
          <Lightformer form="ring" intensity={1.8} position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={11} color="#F1F5F9" />
          <Lightformer form="rect" intensity={4.0} position={[0, -2, -7]} scale={[10, 1.6, 1]} color="#F59E0B" />
        </Environment>

        {/* Studio Rim & Key Lighting */}
        <ambientLight intensity={0.45} color="#CBD5E1" />
        <directionalLight
          position={[6, 8, 5]}
          intensity={3.0}
          color="#FFF3E0"
          castShadow
          shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-6, 4, -3]} intensity={2.2} color="#9CC2EE" />
        <directionalLight position={[0, 2, 7]} intensity={0.95} color="#E2E8F0" />
        <spotLight position={[0, 4.5, -6.5]} intensity={22} angle={0.65} penumbra={0.85} color="#F59E0B" distance={22} />

        <group position={isMobile ? [0, 0.92, 0] : [1.05, 0, 0]} scale={isMobile ? 0.62 : 0.96}>
          <RoofAssembly
            exploded={exploded}
            reducedMotion={reducedMotion}
            parallaxRef={parallaxRef}
          />
        </group>

        <ContactShadows
          position={[isMobile ? 0 : 1.1, isMobile ? -1.45 : -2.15, 0]}
          opacity={0.48}
          scale={12}
          blur={2.4}
          far={4.5}
          color="#000000"
        />
      </Canvas>
    </div>
  );
}
