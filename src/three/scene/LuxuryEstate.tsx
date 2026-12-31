import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getArchTexture } from '../textures/archTextures';
import {
  createBarrelTileGeometry,
  createGableTriangleGeometry,
  createRidgeCapGeometry,
  createStandingSeamRibGeometry,
} from '../geometry/roofBuilders';
import { experienceState } from '../../state/experienceStore';
import type { RoofMaterialId } from '../../data/apexData';

const MAIN_X = -1.4;
const MAIN_W = 9.8;
const MAIN_H = 6.1;
const MAIN_D = 6.8;
const OVERHANG = 0.55;
const PITCH = THREE.MathUtils.degToRad(24);
const HALF_SPAN = MAIN_D / 2;
const RUN = HALF_SPAN + OVERHANG;
const SLOPE_LEN = RUN / Math.cos(PITCH);
const RIDGE_Y = MAIN_H + Math.tan(PITCH) * HALF_SPAN;
const SLOPE_CZ = Math.cos(PITCH) * (SLOPE_LEN / 2);
const SLOPE_CY = RIDGE_Y - Math.sin(PITCH) * (SLOPE_LEN / 2) + 0.08;

const GAR_X = 5.95;
const GAR_W = 5.2;
const GAR_H = 3.35;
const GAR_D = 6.1;
const GAR_Z = 0.55;
const GAR_PITCH = THREE.MathUtils.degToRad(21);
const GAR_RUN = GAR_D / 2 + 0.48;
const GAR_SLOPE = GAR_RUN / Math.cos(GAR_PITCH);
const GAR_RIDGE_Y = GAR_H + Math.tan(GAR_PITCH) * (GAR_D / 2);
const GAR_SCZ = Math.cos(GAR_PITCH) * (GAR_SLOPE / 2);
const GAR_SCY = GAR_RIDGE_Y - Math.sin(GAR_PITCH) * (GAR_SLOPE / 2) + 0.05;

function RoofCladdingSurface({
  material,
  width,
  slopeLen,
  waveRef,
}: {
  material: RoofMaterialId;
  width: number;
  slopeLen: number;
  waveRef: React.MutableRefObject<number>;
}) {
  const grpRef = useRef<THREE.Group>(null);
  const textures = useMemo(
    () => ({
      slate: getArchTexture('slate'),
      metal: getArchTexture('metal'),
      clay: getArchTexture('clay'),
      shingle: getArchTexture('shingle'),
    }),
    []
  );

  const ribGeo = useMemo(() => createStandingSeamRibGeometry(slopeLen, 0.042, 0.072), [slopeLen]);
  const barrelGeo = useMemo(() => createBarrelTileGeometry(0.14, 0.024, 0.52), []);

  useEffect(() => () => ribGeo.dispose(), [ribGeo]);
  useEffect(() => () => barrelGeo.dispose(), [barrelGeo]);

  // Smooth cascade wave animation when swapping materials
  useFrame(() => {
    const grp = grpRef.current;
    if (!grp) return;
    const p = waveRef.current;
    const n = grp.children.length;
    for (let i = 0; i < n; i++) {
      const child = grp.children[i];
      const stagger = (i / Math.max(1, n)) * 0.45;
      const lp = THREE.MathUtils.clamp((p - stagger) / (1 - stagger + 0.001), 0, 1);
      const eased = 1 - Math.pow(1 - lp, 3.2);
      const baseY = (child.userData.baseY as number) ?? 0;
      child.position.y = baseY + (1 - eased) * 0.42;
    }
  });

  if (material === 'metal') {
    const count = Math.max(10, Math.round(width / 0.56));
    return (
      <group ref={grpRef}>
        <mesh castShadow receiveShadow userData={{ baseY: 0.02 }} position={[0, 0.02, 0]}>
          <boxGeometry args={[width, 0.04, slopeLen]} />
          <meshStandardMaterial
            map={textures.metal.map}
            bumpMap={textures.metal.bumpMap}
            bumpScale={0.012}
            roughnessMap={textures.metal.roughnessMap}
            metalness={0.82}
            roughness={0.34}
            color="#4F555E"
          />
        </mesh>
        {Array.from({ length: count }, (_, i) => {
          const x = -width / 2 + 0.16 + (i / (count - 1)) * (width - 0.32);
          return (
            <mesh key={i} geometry={ribGeo} receiveShadow userData={{ baseY: 0.068 }} position={[x, 0.068, 0]}>
              <meshStandardMaterial color="#616873" metalness={0.86} roughness={0.28} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (material === 'clay') {
    const rows = Math.max(5, Math.round(slopeLen / 0.52));
    const cols = Math.max(14, Math.round(width / 0.4));
    const stepZ = slopeLen / rows;
    const stepX = width / cols;
    return (
      <group ref={grpRef}>
        <mesh castShadow receiveShadow userData={{ baseY: 0.01 }} position={[0, 0.01, 0]}>
          <boxGeometry args={[width, 0.04, slopeLen]} />
          <meshStandardMaterial color="#6C3320" roughness={0.86} />
        </mesh>
        {Array.from({ length: rows }, (_, r) => {
          const z = -slopeLen / 2 + stepZ * (r + 0.5);
          const baseY = 0.055 + (r % 2) * 0.008;
          return (
            <ClayTileRow
              key={r}
              cols={cols}
              width={width}
              stepX={stepX}
              z={z}
              baseY={baseY}
              barrelGeo={barrelGeo}
              clayTex={textures.clay}
            />
          );
        })}
      </group>
    );
  }

  const isSlate = material === 'slate';
  const rows = isSlate ? 7 : 8;
  const stepZ = slopeLen / rows;
  const tex = isSlate ? textures.slate : textures.shingle;

  return (
    <group ref={grpRef}>
      {Array.from({ length: rows }, (_, r) => {
        const z = -slopeLen / 2 + stepZ * (r + 0.5);
        const baseY = 0.03 + r * 0.006;
        return (
          <mesh
            key={r}
            castShadow={r === 0}
            receiveShadow
            userData={{ baseY }}
            position={[0, baseY, z]}
            rotation={[-0.03, 0, 0]}
          >
            <boxGeometry args={[width, isSlate ? 0.036 : 0.028, stepZ + 0.06]} />
            <meshStandardMaterial
              map={tex.map}
              bumpMap={tex.bumpMap}
              bumpScale={isSlate ? 0.026 : 0.03}
              roughnessMap={tex.roughnessMap}
              roughness={isSlate ? 0.68 : 0.88}
              metalness={isSlate ? 0.14 : 0.05}
              color={isSlate ? (r % 2 === 0 ? '#434C58' : '#39414C') : r % 2 === 0 ? '#32363C' : '#292C31'}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ClayTileRow({
  cols,
  width,
  stepX,
  z,
  baseY,
  barrelGeo,
  clayTex,
}: {
  cols: number;
  width: number;
  stepX: number;
  z: number;
  baseY: number;
  barrelGeo: THREE.BufferGeometry;
  clayTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = instRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let c = 0; c < cols; c++) {
      const x = -width / 2 + stepX * (c + 0.5);
      dummy.position.set(x, 0, 0);
      dummy.rotation.set(0.04, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(c, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [cols, width, stepX]);

  return (
    <instancedMesh
      ref={instRef}
      args={[barrelGeo, undefined, cols]}
      userData={{ baseY }}
      position={[0, baseY, z]}
      receiveShadow
    >
      <meshStandardMaterial
        map={clayTex.map}
        bumpMap={clayTex.bumpMap}
        bumpScale={0.02}
        roughness={0.78}
        metalness={0.04}
        color="#A65031"
      />
    </instancedMesh>
  );
}

export function LuxuryEstate({
  material,
  lightingStateRef,
}: {
  material: RoofMaterialId;
  lightingStateRef: React.MutableRefObject<{ windowGlow: number }>;
}) {
  const outerLayerRef = useRef<THREE.Group>(null);
  const underLayerRef = useRef<THREE.Group>(null);
  const iceLayerRef = useRef<THREE.Group>(null);
  const deckLayerRef = useRef<THREE.Group>(null);
  const rafterLayerRef = useRef<THREE.Group>(null);
  const leaderGroupRef = useRef<THREE.Group>(null);
  const windowMatRefs = useRef<THREE.MeshStandardMaterial[]>([]);
  const sconceMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const porchLightRef = useRef<THREE.PointLight>(null);
  const interiorLightRef = useRef<THREE.PointLight>(null);

  const waveRef = useRef(1);
  const prevMatRef = useRef<RoofMaterialId>(material);

  useEffect(() => {
    if (prevMatRef.current !== material) {
      waveRef.current = 0;
      prevMatRef.current = material;
    }
  }, [material]);

  const tex = useMemo(
    () => ({
      stucco: getArchTexture('stucco'),
      stone: getArchTexture('stone'),
      cedar: getArchTexture('cedar'),
      underlayment: getArchTexture('underlayment'),
      iceShield: getArchTexture('iceShield'),
      plywood: getArchTexture('plywood'),
    }),
    []
  );

  const mainRidgeGeo = useMemo(() => createRidgeCapGeometry(MAIN_W + OVERHANG * 2 + 0.14, 0.34, 0.12), []);
  const garRidgeGeo = useMemo(() => createRidgeCapGeometry(GAR_W + 0.96, 0.28, 0.1), []);
  const mainGableGeo = useMemo(() => createGableTriangleGeometry(HALF_SPAN, PITCH, 0.24), []);
  const garGableGeo = useMemo(() => createGableTriangleGeometry(GAR_D / 2, GAR_PITCH, 0.22), []);

  useEffect(() => {
    return () => {
      mainRidgeGeo.dispose();
      garRidgeGeo.dispose();
      mainGableGeo.dispose();
      garGableGeo.dispose();
    };
  }, [mainRidgeGeo, garRidgeGeo, mainGableGeo, garGableGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (waveRef.current < 1) {
      waveRef.current = Math.min(1, waveRef.current + dt * 1.35);
    }

    // Act 2 Realistic Architectural Cutaway Lift (16% -> 34%)
    const p = experienceState.smoothProgress;
    let lift = 0;
    if (p >= 0.15 && p <= 0.35) {
      const local = (p - 0.15) / 0.2;
      lift = Math.sin(local * Math.PI);
      lift = Math.min(1, lift * 1.45);
    }

    const ease = 1 - Math.exp(-5.0 * dt);
    if (outerLayerRef.current) outerLayerRef.current.position.y = THREE.MathUtils.lerp(outerLayerRef.current.position.y, SLOPE_CY + lift * 2.55, ease);
    if (underLayerRef.current) underLayerRef.current.position.y = THREE.MathUtils.lerp(underLayerRef.current.position.y, SLOPE_CY + lift * 1.75, ease);
    if (iceLayerRef.current) iceLayerRef.current.position.y = THREE.MathUtils.lerp(iceLayerRef.current.position.y, SLOPE_CY + lift * 1.08, ease);
    if (deckLayerRef.current) deckLayerRef.current.position.y = THREE.MathUtils.lerp(deckLayerRef.current.position.y, SLOPE_CY + lift * 0.48, ease);
    if (rafterLayerRef.current) rafterLayerRef.current.position.y = THREE.MathUtils.lerp(rafterLayerRef.current.position.y, SLOPE_CY, ease);

    if (leaderGroupRef.current) {
      const cur = ((outerLayerRef.current?.position.y ?? SLOPE_CY) - SLOPE_CY) / 2.55;
      leaderGroupRef.current.visible = cur > 0.06;
      leaderGroupRef.current.scale.y = Math.max(0.02, cur);
    }

    // Warm golden interior window & sconce glow
    const glow = lightingStateRef.current.windowGlow;
    windowMatRefs.current.forEach((m) => {
      if (m) m.emissiveIntensity = glow;
    });
    if (sconceMatRef.current) sconceMatRef.current.emissiveIntensity = Math.max(0.2, glow * 1.25);
    if (porchLightRef.current) porchLightRef.current.intensity = Math.max(0, (glow - 0.2) * 5.2);
    if (interiorLightRef.current) interiorLightRef.current.intensity = Math.max(0, (glow - 0.4) * 6.5);
  });

  const registerWin = (idx: number) => (el: THREE.MeshStandardMaterial | null) => {
    if (el) windowMatRefs.current[idx] = el;
  };

  const ridgeColor =
    material === 'clay' ? '#8E4126' : material === 'metal' ? '#464C54' : material === 'slate' ? '#363E48' : '#26292E';

  const rafterXs = useMemo(
    () => Array.from({ length: 12 }, (_, i) => -MAIN_W / 2 - 0.2 + (i / 11) * (MAIN_W + 0.4)),
    []
  );

  return (
    <group>
      {/* ==================== MAIN TWO-STORY HOUSE BODY ==================== */}
      <group position={[MAIN_X, 0, 0]}>
        {/* Foundation Stone Plinth */}
        <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[MAIN_W + 0.22, 0.4, MAIN_D + 0.22]} />
          <meshStandardMaterial map={tex.stone.map} bumpMap={tex.stone.bumpMap} bumpScale={0.03} roughness={0.9} />
        </mesh>

        {/* Primary Warm Limestone Stucco Two-Story Mass */}
        <mesh castShadow receiveShadow position={[0, MAIN_H / 2 + 0.1, 0]}>
          <boxGeometry args={[MAIN_W, MAIN_H + 0.04, MAIN_D]} />
          <meshStandardMaterial
            map={tex.stucco.map}
            bumpMap={tex.stucco.bumpMap}
            bumpScale={0.02}
            roughness={0.86}
            color="#F0EAE0"
          />
        </mesh>

        {/* Stacked Stone Architectural Corner Feature Pier */}
        <mesh castShadow receiveShadow position={[-3.2, MAIN_H / 2 + 0.1, 3.35]}>
          <boxGeometry args={[2.3, MAIN_H, 0.36]} />
          <meshStandardMaterial map={tex.stone.map} bumpMap={tex.stone.bumpMap} bumpScale={0.04} roughness={0.9} />
        </mesh>

        {/* Recessed Vertical Cedar Timber Upper Accent Panel */}
        <mesh castShadow receiveShadow position={[2.0, 4.45, 3.43]}>
          <boxGeometry args={[4.4, 2.7, 0.08]} />
          <meshStandardMaterial map={tex.cedar.map} bumpMap={tex.cedar.bumpMap} bumpScale={0.025} roughness={0.78} />
        </mesh>

        {/* Gable End Triangular Walls (sealed flush to ridge underside) */}
        <mesh geometry={mainGableGeo} castShadow receiveShadow position={[MAIN_W / 2 - 0.12, MAIN_H - 0.06, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.03, 1.08, 1]}>
          <meshStandardMaterial map={tex.stucco.map} roughness={0.86} color="#EEE8DE" />
        </mesh>
        <mesh geometry={mainGableGeo} castShadow receiveShadow position={[-(MAIN_W / 2 - 0.12), MAIN_H - 0.06, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[1.03, 1.08, 1]}>
          <meshStandardMaterial map={tex.stucco.map} roughness={0.86} color="#EEE8DE" />
        </mesh>

        {/* Boxed Warm Cedar Eave Soffits (closes overhang underside completely) */}
        {[1, -1].map((s) => (
          <mesh key={`sof-${s}`} receiveShadow position={[0, MAIN_H - 0.22, s * (HALF_SPAN + OVERHANG / 2)]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2 + 0.04, 0.06, OVERHANG + 0.12]} />
            <meshStandardMaterial map={tex.cedar.map} roughness={0.78} />
          </mesh>
        ))}

        {/* Fascia Trim Boards & Continuous Perimeter Gutters */}
        <mesh castShadow position={[0, MAIN_H - 0.12, HALF_SPAN + OVERHANG - 0.02]}>
          <boxGeometry args={[MAIN_W + OVERHANG * 2 + 0.08, 0.28, 0.08]} />
          <meshStandardMaterial color="#2C2E32" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh castShadow position={[0, MAIN_H - 0.12, -(HALF_SPAN + OVERHANG - 0.02)]}>
          <boxGeometry args={[MAIN_W + OVERHANG * 2 + 0.08, 0.28, 0.08]} />
          <meshStandardMaterial color="#2C2E32" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Front & Rear Gutters */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, MAIN_H - 0.18, s * (HALF_SPAN + OVERHANG + 0.06)]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2 + 0.1, 0.14, 0.14]} />
            <meshStandardMaterial color="#232528" metalness={0.68} roughness={0.36} />
          </mesh>
        ))}

        {/* Vertical Downspouts */}
        {[
          [-MAIN_W / 2 - 0.02, HALF_SPAN + 0.05],
          [MAIN_W / 2 + 0.02, HALF_SPAN + 0.05],
          [-MAIN_W / 2 - 0.02, -(HALF_SPAN + 0.05)],
          [MAIN_W / 2 + 0.02, -(HALF_SPAN + 0.05)],
        ].map(([x, z], i) => (
          <mesh key={i} castShadow position={[x, MAIN_H / 2 - 0.1, z]}>
            <cylinderGeometry args={[0.045, 0.045, MAIN_H - 0.2, 8]} />
            <meshStandardMaterial color="#26292E" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}

        {/* Architectural Stacked-Stone Chimney */}
        <group position={[-3.3, MAIN_H + 1.45, -1.2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.15, 2.9, 0.95]} />
            <meshStandardMaterial map={tex.stone.map} bumpMap={tex.stone.bumpMap} bumpScale={0.04} roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, 1.5, 0]}>
            <boxGeometry args={[1.3, 0.16, 1.1]} />
            <meshStandardMaterial color="#2A2C30" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>

        {/* ====== LARGE GLASS WINDOWS (WARM INTERIOR GLOW AT DUSK/TWILIGHT) ====== */}
        {/* Upper Front Picture Windows */}
        {[-0.9, 1.85, 3.6].map((wx, i) => (
          <group key={`uf-${i}`} position={[wx, 4.45, MAIN_D / 2 + 0.06]}>
            <mesh>
              <boxGeometry args={[i === 1 ? 2.4 : 1.55, 1.75, 0.06]} />
              <meshStandardMaterial color="#24272B" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[i === 1 ? 2.24 : 1.39, 1.59, 0.04]} />
              <meshStandardMaterial
                ref={registerWin(i)}
                color="#9EB2C4"
                emissive="#FFB85C"
                emissiveIntensity={0.5}
                roughness={0.1}
                metalness={0.65}
              />
            </mesh>
          </group>
        ))}

        {/* Lower Front Floor-to-Ceiling Glass */}
        <group position={[2.45, 1.6, MAIN_D / 2 + 0.06]}>
          <mesh>
            <boxGeometry args={[3.1, 2.45, 0.08]} />
            <meshStandardMaterial color="#24272B" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[2.9, 2.25, 0.05]} />
            <meshStandardMaterial
              ref={registerWin(3)}
              color="#95AABF"
              emissive="#FFB85C"
              emissiveIntensity={0.55}
              roughness={0.1}
              metalness={0.65}
            />
          </mesh>
        </group>

        {/* Side West Windows */}
        <group position={[-MAIN_W / 2 - 0.06, 4.45, 0.4]}>
          <mesh>
            <boxGeometry args={[0.08, 1.65, 3.2]} />
            <meshStandardMaterial color="#24272B" roughness={0.4} />
          </mesh>
          <mesh position={[-0.02, 0, 0]}>
            <boxGeometry args={[0.05, 1.48, 3.0]} />
            <meshStandardMaterial
              ref={registerWin(4)}
              color="#95AABF"
              emissive="#FFB85C"
              emissiveIntensity={0.5}
              roughness={0.1}
              metalness={0.65}
            />
          </mesh>
        </group>

        {/* Rear Terrace Floor-to-Ceiling Sliding Glass (Act 5 Showcase!) */}
        {[-2.4, 1.4].map((rx, i) => (
          <group key={`rt-${i}`} position={[rx, 1.65, -MAIN_D / 2 - 0.06]}>
            <mesh>
              <boxGeometry args={[3.4, 2.6, 0.08]} />
              <meshStandardMaterial color="#24272B" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[3.2, 2.4, 0.05]} />
              <meshStandardMaterial
                ref={registerWin(5 + i)}
                color="#9EB2C4"
                emissive="#FFB85C"
                emissiveIntensity={0.6}
                roughness={0.08}
                metalness={0.65}
              />
            </mesh>
          </group>
        ))}

        {/* Rear Upper Balcony Windows */}
        <group position={[0.4, 4.45, -MAIN_D / 2 - 0.06]}>
          <mesh>
            <boxGeometry args={[5.8, 1.75, 0.08]} />
            <meshStandardMaterial color="#24272B" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[5.6, 1.58, 0.05]} />
            <meshStandardMaterial
              ref={registerWin(7)}
              color="#9EB2C4"
              emissive="#FFB85C"
              emissiveIntensity={0.55}
              roughness={0.08}
              metalness={0.65}
            />
          </mesh>
        </group>

        {/* ====== COVERED FRONT PORCH ====== */}
        <group position={[0, 0, 4.25]}>
          {/* Stone Porch Steps */}
          <mesh receiveShadow position={[0, 0.14, 0]}>
            <boxGeometry args={[3.4, 0.28, 1.85]} />
            <meshStandardMaterial map={tex.stone.map} roughness={0.86} color="#D8D2C8" />
          </mesh>
          {/* Cedar Entry Pivot Door */}
          <mesh castShadow position={[0, 1.48, -0.78]}>
            <boxGeometry args={[1.38, 2.42, 0.14]} />
            <meshStandardMaterial map={tex.cedar.map} roughness={0.68} />
          </mesh>
          {/* Bronze Door Pull */}
          <mesh position={[0.45, 1.4, -0.68]}>
            <boxGeometry args={[0.04, 0.68, 0.06]} />
            <meshStandardMaterial color="#C89B3C" metalness={0.88} roughness={0.28} />
          </mesh>
          {/* Porch Canopy Roof */}
          <mesh castShadow receiveShadow position={[0, 2.92, 0.08]}>
            <boxGeometry args={[3.5, 0.22, 1.9]} />
            <meshStandardMaterial color="#2C2E32" roughness={0.52} metalness={0.4} />
          </mesh>
          <mesh position={[0, 2.79, 0.08]}>
            <boxGeometry args={[3.35, 0.04, 1.75]} />
            <meshStandardMaterial map={tex.cedar.map} roughness={0.76} />
          </mesh>
          {/* Twin Architectural Columns */}
          {[-1.52, 1.52].map((cx, i) => (
            <mesh key={i} castShadow position={[cx, 1.45, 0.78]}>
              <boxGeometry args={[0.24, 2.65, 0.24]} />
              <meshStandardMaterial map={tex.stone.map} roughness={0.88} />
            </mesh>
          ))}
          <pointLight ref={porchLightRef} position={[0, 2.62, 0.1]} color="#FFC978" intensity={1.5} distance={9} decay={2} />
        </group>

        {/* Warm interior bounce point light */}
        <pointLight ref={interiorLightRef} position={[1.5, 3.0, 2.0]} color="#FFBE6B" intensity={0} distance={14} decay={2} />

        {/* ====== MAIN ROOF: 5-LAYER ARCHITECTURAL CUTAWAY ====== */}
        {/* Rear Slope (stays intact as solid backdrop) */}
        <group position={[0, SLOPE_CY, -SLOPE_CZ]} rotation={[-PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.06, 0]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2, 0.12, SLOPE_LEN]} />
            <meshStandardMaterial color="#3A3129" roughness={0.84} />
          </mesh>
          <group rotation={[0, Math.PI, 0]}>
            <RoofCladdingSurface material={material} width={MAIN_W + OVERHANG * 2} slopeLen={SLOPE_LEN} waveRef={waveRef} />
          </group>
        </group>

        {/* Front Slope: 5 Separated Layers for Act 2 Cutaway */}
        {/* Minimal Brushed-Bronze Leader Lines */}
        <group ref={leaderGroupRef} visible={false}>
          {[
            [-(MAIN_W / 2 + 0.35), HALF_SPAN + 0.25],
            [MAIN_W / 2 + 0.35, HALF_SPAN + 0.25],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, MAIN_H + 1.55, z]}>
              <cylinderGeometry args={[0.012, 0.012, 2.85, 6]} />
              <meshBasicMaterial color="#C89B3C" transparent opacity={0.8} />
            </mesh>
          ))}
        </group>

        {/* Layer 01: Structural Timber Rafters */}
        <group ref={rafterLayerRef} position={[0, SLOPE_CY, SLOPE_CZ]} rotation={[PITCH, 0, 0]}>
          {rafterXs.map((rx, i) => (
            <mesh key={i} castShadow position={[rx, -0.14, 0]}>
              <boxGeometry args={[0.1, 0.24, SLOPE_LEN - 0.06]} />
              <meshStandardMaterial color="#7C5C3D" roughness={0.82} />
            </mesh>
          ))}
        </group>

        {/* Layer 02: Exterior Plywood Sheathing Deck */}
        <group ref={deckLayerRef} position={[0, SLOPE_CY, SLOPE_CZ]} rotation={[PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.02, 0]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2, 0.06, SLOPE_LEN]} />
            <meshStandardMaterial map={tex.plywood.map} bumpMap={tex.plywood.bumpMap} bumpScale={0.015} roughness={0.86} />
          </mesh>
        </group>

        {/* Layer 03: Ice & Water Shield Membrane */}
        <group ref={iceLayerRef} position={[0, SLOPE_CY, SLOPE_CZ]} rotation={[PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.015, 0]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2 - 0.04, 0.025, SLOPE_LEN - 0.04]} />
            <meshStandardMaterial map={tex.iceShield.map} roughness={0.62} />
          </mesh>
        </group>

        {/* Layer 04: Synthetic Breathable Underlayment */}
        <group ref={underLayerRef} position={[0, SLOPE_CY, SLOPE_CZ]} rotation={[PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.035, 0]}>
            <boxGeometry args={[MAIN_W + OVERHANG * 2 - 0.04, 0.02, SLOPE_LEN - 0.04]} />
            <meshStandardMaterial map={tex.underlayment.map} roughness={0.82} />
          </mesh>
        </group>

        {/* Layer 05: Outer Swappable PBR Roofing Cladding */}
        <group ref={outerLayerRef} position={[0, SLOPE_CY, SLOPE_CZ]} rotation={[PITCH, 0, 0]}>
          <RoofCladdingSurface material={material} width={MAIN_W + OVERHANG * 2} slopeLen={SLOPE_LEN} waveRef={waveRef} />
        </group>

        {/* Main Ridge Cap */}
        <mesh geometry={mainRidgeGeo} castShadow receiveShadow position={[0, RIDGE_Y + 0.16, 0]}>
          <meshStandardMaterial
            color={ridgeColor}
            metalness={material === 'metal' ? 0.84 : 0.2}
            roughness={material === 'metal' ? 0.3 : 0.65}
          />
        </mesh>
      </group>

      {/* ==================== ATTACHED DOUBLE GARAGE WING ==================== */}
      <group position={[GAR_X, 0, GAR_Z]}>
        {/* Garage Wall Body */}
        <mesh castShadow receiveShadow position={[0, GAR_H / 2 + 0.1, 0]}>
          <boxGeometry args={[GAR_W, GAR_H, GAR_D]} />
          <meshStandardMaterial map={tex.stucco.map} roughness={0.86} color="#EBE5DA" />
        </mesh>
        <mesh geometry={garGableGeo} castShadow receiveShadow position={[GAR_W / 2 - 0.11, GAR_H, 0]} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial map={tex.stucco.map} roughness={0.86} color="#EBE5DA" />
        </mesh>

        {/* Ribbed Bronze-Charcoal Double Garage Door */}
        <group position={[0, 1.38, GAR_D / 2 + 0.04]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.15, 2.52, 0.1]} />
            <meshStandardMaterial color="#33363B" roughness={0.48} metalness={0.42} />
          </mesh>
          {[-0.85, -0.28, 0.28, 0.85].map((y, i) => (
            <mesh key={i} position={[0, y, 0.055]}>
              <boxGeometry args={[4.12, 0.04, 0.02]} />
              <meshStandardMaterial color="#1F2124" roughness={0.55} />
            </mesh>
          ))}
        </group>

        {/* Twin Warm Exterior Coach Sconces */}
        {[-2.32, 2.32].map((sx, i) => (
          <mesh key={i} position={[sx, 2.15, GAR_D / 2 + 0.08]}>
            <boxGeometry args={[0.14, 0.34, 0.12]} />
            <meshStandardMaterial
              ref={i === 0 ? sconceMatRef : undefined}
              color="#FFF0D2"
              emissive="#FFB64D"
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}

        {/* Garage Front & Rear Roof Slopes */}
        <group position={[0, GAR_SCY, GAR_SCZ]} rotation={[GAR_PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.05, 0]}>
            <boxGeometry args={[GAR_W + 0.9, 0.1, GAR_SLOPE]} />
            <meshStandardMaterial color="#3A3129" roughness={0.84} />
          </mesh>
          <RoofCladdingSurface material={material} width={GAR_W + 0.9} slopeLen={GAR_SLOPE} waveRef={waveRef} />
        </group>
        <group position={[0, GAR_SCY, -GAR_SCZ]} rotation={[-GAR_PITCH, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.05, 0]}>
            <boxGeometry args={[GAR_W + 0.9, 0.1, GAR_SLOPE]} />
            <meshStandardMaterial color="#3A3129" roughness={0.84} />
          </mesh>
          <group rotation={[0, Math.PI, 0]}>
            <RoofCladdingSurface material={material} width={GAR_W + 0.9} slopeLen={GAR_SLOPE} waveRef={waveRef} />
          </group>
        </group>
        <mesh geometry={garRidgeGeo} castShadow receiveShadow position={[0, GAR_RIDGE_Y + 0.12, 0]}>
          <meshStandardMaterial color={ridgeColor} metalness={material === 'metal' ? 0.84 : 0.2} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
