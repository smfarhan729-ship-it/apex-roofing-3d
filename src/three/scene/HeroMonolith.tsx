import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createForgeShaderMaterial } from '../shaders/forgeShader';
import { createLaserShaderMaterial } from '../shaders/laserShader';
import { getProceduralPBR } from '../textures/proceduralMaps';
import { createRidgeCapGeometry } from '../geometry/roofBuilders';
import { experienceState } from '../../state/experienceStore';
import { FORGE_MATERIALS, type ForgeMaterialId } from '../../data/apexData';

const W = 4.6;
const SLOPE_LEN = 2.15;
const PITCH = THREE.MathUtils.degToRad(26);
const SLOPE_Z = Math.cos(PITCH) * (SLOPE_LEN / 2);
const SLOPE_Y = Math.sin(PITCH) * (SLOPE_LEN / 2);

function getForgeMat(id: ForgeMaterialId) {
  return FORGE_MATERIALS.find((m) => m.id === id) || FORGE_MATERIALS[0];
}

export function HeroMonolith() {
  const rootRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const thermalRef = useRef<THREE.Group>(null);
  const membraneRef = useRef<THREE.Group>(null);
  const battenRef = useRef<THREE.Group>(null);
  const trussRef = useRef<THREE.Group>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const guidesRef = useRef<THREE.Group>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const lastMaterialRef = useRef<ForgeMaterialId>('obsidian');
  const prevBase = useMemo(() => new THREE.Color(), []);
  const prevAccent = useMemo(() => new THREE.Color(), []);
  const nextBase = useMemo(() => new THREE.Color(), []);
  const nextAccent = useMemo(() => new THREE.Color(), []);

  const forgeMat = useMemo(() => createForgeShaderMaterial(), []);
  const laserMat = useMemo(() => createLaserShaderMaterial(), []);
  const ridgeGeo = useMemo(() => createRidgeCapGeometry(W + 0.16, 0.34, 0.11), []);

  const pbr = useMemo(
    () => ({
      insulation: getProceduralPBR('insulation'),
      membrane: getProceduralPBR('membrane'),
      timber: getProceduralPBR('timber'),
    }),
    []
  );

  const rafterXs = useMemo(
    () => Array.from({ length: 6 }, (_, i) => -W / 2 + 0.22 + (i / 5) * (W - 0.44)),
    []
  );

  useEffect(() => {
    return () => {
      forgeMat.dispose();
      laserMat.dispose();
      ridgeGeo.dispose();
    };
  }, [forgeMat, laserMat, ridgeGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = experienceState.smoothProgress;

    // 1. Trigger GLSL liquid material ripple wave whenever materialId changes
    if (experienceState.materialId !== lastMaterialRef.current) {
      const prevSpec = getForgeMat(lastMaterialRef.current);
      const nextSpec = getForgeMat(experienceState.materialId);
      prevBase.setRGB(...prevSpec.baseColor);
      prevAccent.setRGB(...prevSpec.accentColor);
      nextBase.setRGB(...nextSpec.baseColor);
      nextAccent.setRGB(...nextSpec.accentColor);

      forgeMat.uniforms.uPrevBase.value.copy(prevBase);
      forgeMat.uniforms.uPrevAccent.value.copy(prevAccent);
      forgeMat.uniforms.uNextBase.value.copy(nextBase);
      forgeMat.uniforms.uNextAccent.value.copy(nextAccent);
      forgeMat.uniforms.uPrevRough.value = prevSpec.roughness;
      forgeMat.uniforms.uNextRough.value = nextSpec.roughness;
      forgeMat.uniforms.uPrevMetal.value = prevSpec.metalness;
      forgeMat.uniforms.uNextMetal.value = nextSpec.metalness;
      forgeMat.uniforms.uRippleAmp.value = nextSpec.rippleAmp;
      forgeMat.uniforms.uEmissiveEdge.value = nextSpec.emissiveEdge;
      forgeMat.uniforms.uSolarGrid.value = nextSpec.id === 'solar' ? 1.0 : 0.0;
      forgeMat.uniforms.uRippleTime.value = 0.0;
      lastMaterialRef.current = experienceState.materialId;
    }

    // Advance shader uniforms smoothly
    forgeMat.uniforms.uTime.value = t;
    forgeMat.uniforms.uRippleTime.value = Math.min(10, forgeMat.uniforms.uRippleTime.value + dt * 1.45);
    const inForge = p > 0.31 && p < 0.54 ? 1.0 : 0.0;
    forgeMat.uniforms.uForgeActive.value = THREE.MathUtils.lerp(
      forgeMat.uniforms.uForgeActive.value,
      inForge,
      1 - Math.exp(-3.5 * dt)
    );
    const inSolarStorm = p > 0.51 && p < 0.71 && experienceState.stormMode === 'solar' ? 1.0 : 0.0;
    forgeMat.uniforms.uHeatGlow.value = THREE.MathUtils.lerp(
      forgeMat.uniforms.uHeatGlow.value,
      inSolarStorm,
      1 - Math.exp(-3.5 * dt)
    );

    // 2. Act 2 Laser Scan sweep & 5-Layer Explosion timeline
    let explodeTarget = 0;
    let laserOpacity = 0;
    let laserX = -3.4;

    if (p >= 0.16 && p <= 0.34) {
      const local = (p - 0.16) / 0.18;
      // Smooth ramp up & hold exploded
      explodeTarget = THREE.MathUtils.smoothstep(local, 0.15, 0.72);
      laserX = THREE.MathUtils.lerp(-3.4, 3.4, local);
      laserOpacity = Math.sin(local * Math.PI) * 1.1;
    } else if (p > 0.34 && p < 0.42) {
      // Smooth magnetic re-close entering Act 3 Forge close-up
      explodeTarget = 1 - THREE.MathUtils.smoothstep(p, 0.34, 0.41);
    } else if (p > 0.84 && p < 0.94) {
      // Brief pre-slam hover before magnetic Act 6 reassembly!
      explodeTarget = (1 - THREE.MathUtils.smoothstep(p, 0.86, 0.935)) * 0.48;
    }

    laserMat.uniforms.uTime.value = t;
    laserMat.uniforms.uOpacity.value = laserOpacity;
    if (laserRef.current) {
      laserRef.current.visible = laserOpacity > 0.02;
      laserRef.current.position.x = laserX;
    }

    const expEase = 1 - Math.exp(-6.0 * dt);
    if (outerRef.current) {
      outerRef.current.position.y = THREE.MathUtils.lerp(outerRef.current.position.y, explodeTarget * 1.82, expEase);
    }
    if (thermalRef.current) {
      thermalRef.current.position.y = THREE.MathUtils.lerp(thermalRef.current.position.y, explodeTarget * 1.05, expEase);
    }
    if (membraneRef.current) {
      membraneRef.current.position.y = THREE.MathUtils.lerp(membraneRef.current.position.y, explodeTarget * 0.34, expEase);
    }
    if (battenRef.current) {
      battenRef.current.position.y = THREE.MathUtils.lerp(battenRef.current.position.y, explodeTarget * -0.35, expEase);
    }
    if (trussRef.current) {
      trussRef.current.position.y = THREE.MathUtils.lerp(trussRef.current.position.y, explodeTarget * -1.08, expEase);
    }

    // Glowing vertical dimension alignment rails
    if (guidesRef.current) {
      const currentExp = (outerRef.current?.position.y || 0) / 1.82;
      guidesRef.current.visible = currentExp > 0.04;
      guidesRef.current.scale.y = Math.max(0.02, currentExp);
      guidesRef.current.children.forEach((c) => {
        const mesh = c as THREE.Mesh;
        const m = mesh.material as THREE.MeshBasicMaterial;
        m.opacity = currentExp * 0.72;
      });
    }

    // 3. Subtle suspended floating motion in deep obsidian space
    if (rootRef.current) {
      const floatAmp = p > 0.88 ? 0.04 : 0.12;
      rootRef.current.position.y = Math.sin(t * 0.7) * floatAmp + (p > 0.88 ? 0.15 : 0.25);
      // Slight gentle horizon pitch drift in Act 1
      rootRef.current.rotation.y = p < 0.16 ? Math.sin(t * 0.22) * 0.08 : 0;
    }

    // Act 6 golden monument rim surge
    if (rimLightRef.current) {
      const finaleGlow = THREE.MathUtils.smoothstep(p, 0.86, 0.96);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        8 + finaleGlow * 28,
        expEase
      );
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.25, 0]}>
      {/* Warm golden interior / monument core glow */}
      <pointLight ref={rimLightRef} position={[0, -0.4, 2.2]} color="#F59E0B" intensity={8} distance={14} decay={1.8} />

      {/* Act 2 Sweeping GLSL Amber Laser X-Ray Plane */}
      <mesh ref={laserRef} visible={false} position={[0, 0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.2, 5.2]} />
        <primitive object={laserMat} attach="material" />
      </mesh>

      {/* Glowing Amber Architectural Dimension Guides (visible during Act 2 explosion) */}
      <group ref={guidesRef} visible={false}>
        {[
          [-W / 2 + 0.06, -1.78],
          [W / 2 - 0.06, -1.78],
          [-W / 2 + 0.06, 1.78],
          [W / 2 - 0.06, 1.78],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.35, z]}>
            <cylinderGeometry args={[0.008, 0.008, 3.05, 6]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* L-05: Titanium Standing-Seam / Liquid Forge GLSL Shell */}
      <group ref={outerRef}>
        <mesh
          castShadow
          receiveShadow
          position={[0, SLOPE_Y - 0.08, SLOPE_Z]}
          rotation={[PITCH, 0, 0]}
          material={forgeMat}
        >
          <planeGeometry args={[W, SLOPE_LEN, 96, 48]} />
        </mesh>
        <mesh
          castShadow
          receiveShadow
          position={[0, SLOPE_Y - 0.08, -SLOPE_Z]}
          rotation={[-PITCH, Math.PI, 0]}
          material={forgeMat}
        >
          <planeGeometry args={[W, SLOPE_LEN, 96, 48]} />
        </mesh>
        {/* Solid underside backing trim */}
        <mesh position={[0, SLOPE_Y - 0.11, SLOPE_Z]} rotation={[PITCH, 0, 0]}>
          <boxGeometry args={[W, 0.04, SLOPE_LEN]} />
          <meshStandardMaterial color="#12141A" metalness={0.8} roughness={0.38} />
        </mesh>
        <mesh position={[0, SLOPE_Y - 0.11, -SLOPE_Z]} rotation={[-PITCH, 0, 0]}>
          <boxGeometry args={[W, 0.04, SLOPE_LEN]} />
          <meshStandardMaterial color="#12141A" metalness={0.8} roughness={0.38} />
        </mesh>
        {/* Precision Ridge Cap */}
        <mesh geometry={ridgeGeo} position={[0, Math.sin(PITCH) * SLOPE_LEN - 0.01, 0]}>
          <meshStandardMaterial color="#2C313C" metalness={0.9} roughness={0.22} />
        </mesh>
        {/* Glowing electric amber eave light reveals */}
        {[1, -1].map((side) => (
          <mesh key={side} position={[0, -0.06, side * (SLOPE_Z * 2 + 0.02)]}>
            <boxGeometry args={[W + 0.04, 0.026, 0.028]} />
            <meshBasicMaterial color="#F59E0B" toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* L-04: Acoustic Thermal Core (PIR Rigid Insulation) */}
      <group ref={thermalRef}>
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[0, SLOPE_Y - 0.23, side * SLOPE_Z]}
            rotation={[side * PITCH, 0, 0]}
          >
            <boxGeometry args={[W - 0.08, 0.11, SLOPE_LEN - 0.08]} />
            <meshStandardMaterial
              map={pbr.insulation.map}
              roughness={0.78}
              metalness={0.18}
              color="#C49F72"
            />
          </mesh>
        ))}
      </group>

      {/* L-03: Hydro-Shield Membrane */}
      <group ref={membraneRef}>
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[0, SLOPE_Y - 0.32, side * SLOPE_Z]}
            rotation={[side * PITCH, 0, 0]}
          >
            <boxGeometry args={[W - 0.02, 0.02, SLOPE_LEN - 0.02]} />
            <meshStandardMaterial
              map={pbr.membrane.map}
              roughness={0.8}
              metalness={0.15}
              color="#232B38"
              emissive="#F59E0B"
              emissiveIntensity={0.08}
            />
          </mesh>
        ))}
      </group>

      {/* L-02: Carbon-Reinforced Battens & Rails */}
      <group ref={battenRef}>
        {[1, -1].map((side) => (
          <group
            key={side}
            position={[0, SLOPE_Y - 0.41, side * SLOPE_Z]}
            rotation={[side * PITCH, 0, 0]}
          >
            {[-0.82, -0.28, 0.28, 0.82].map((z, i) => (
              <mesh key={i} position={[0, 0, z]}>
                <boxGeometry args={[W - 0.08, 0.04, 0.06]} />
                <meshStandardMaterial color="#8E99A8" metalness={0.88} roughness={0.28} />
              </mesh>
            ))}
            {rafterXs.map((x, i) => (
              <mesh key={i} position={[x, -0.028, 0]}>
                <boxGeometry args={[0.06, 0.04, SLOPE_LEN - 0.06]} />
                <meshStandardMaterial color="#1B1F27" metalness={0.7} roughness={0.4} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* L-01: Structural Timber Truss & Steel Tie-Beams */}
      <group ref={trussRef}>
        {[1, -1].map((side) => (
          <group
            key={side}
            position={[0, SLOPE_Y - 0.56, side * SLOPE_Z]}
            rotation={[side * PITCH, 0, 0]}
          >
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[W, 0.04, SLOPE_LEN]} />
              <meshStandardMaterial map={pbr.timber.map} roughness={0.78} color="#4D3C2E" />
            </mesh>
            {rafterXs.map((x, i) => (
              <mesh key={i} position={[x, -0.1, 0]}>
                <boxGeometry args={[0.09, 0.22, SLOPE_LEN - 0.04]} />
                <meshStandardMaterial color="#382C23" roughness={0.8} />
              </mesh>
            ))}
          </group>
        ))}
        {rafterXs.map((x, i) => (
          <mesh key={i} position={[x, -0.68, 0]}>
            <boxGeometry args={[0.065, 0.08, SLOPE_Z * 2.15]} />
            <meshStandardMaterial color="#252933" metalness={0.86} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
