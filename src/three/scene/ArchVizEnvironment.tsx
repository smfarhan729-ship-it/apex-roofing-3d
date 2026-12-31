import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';

interface SkyTarget {
  sunPos: THREE.Vector3;
  turbidity: number;
  rayleigh: number;
  mie: number;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  sunColor: THREE.Color;
  sunInt: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiInt: number;
  cloudColor: THREE.Color;
  cloudOpacity: number;
  windowGlow: number;
}

const TARGETS: Record<'noon' | 'golden' | 'dusk' | 'storm' | 'twilight', SkyTarget> = {
  noon: {
    sunPos: new THREE.Vector3(24, 52, 22),
    turbidity: 2.8,
    rayleigh: 1.2,
    mie: 0.004,
    fogColor: new THREE.Color('#DCE8F4'),
    fogNear: 38,
    fogFar: 118,
    sunColor: new THREE.Color('#FFFBF2'),
    sunInt: 3.1,
    hemiSky: new THREE.Color('#B8D8F8'),
    hemiGround: new THREE.Color('#6B7358'),
    hemiInt: 1.25,
    cloudColor: new THREE.Color('#FFFFFF'),
    cloudOpacity: 0.58,
    windowGlow: 0.12,
  },
  golden: {
    sunPos: new THREE.Vector3(46, 13, 28),
    turbidity: 6.5,
    rayleigh: 2.2,
    mie: 0.012,
    fogColor: new THREE.Color('#E8D3B8'),
    fogNear: 34,
    fogFar: 110,
    sunColor: new THREE.Color('#FFD29D'),
    sunInt: 2.9,
    hemiSky: new THREE.Color('#9AB5D4'),
    hemiGround: new THREE.Color('#5F5740'),
    hemiInt: 0.95,
    cloudColor: new THREE.Color('#FFE8CE'),
    cloudOpacity: 0.52,
    windowGlow: 0.55,
  },
  dusk: {
    sunPos: new THREE.Vector3(-42, -0.6, -26),
    turbidity: 4.5,
    rayleigh: 1.4,
    mie: 0.012,
    fogColor: new THREE.Color('#2E3750'),
    fogNear: 28,
    fogFar: 95,
    sunColor: new THREE.Color('#F2A670'),
    sunInt: 1.15,
    hemiSky: new THREE.Color('#4B5F88'),
    hemiGround: new THREE.Color('#272622'),
    hemiInt: 0.72,
    cloudColor: new THREE.Color('#7C6F82'),
    cloudOpacity: 0.42,
    windowGlow: 2.35,
  },
  storm: {
    sunPos: new THREE.Vector3(-12, 22, 18),
    turbidity: 11.0,
    rayleigh: 0.55,
    mie: 0.035,
    fogColor: new THREE.Color('#5C6A7A'),
    fogNear: 22,
    fogFar: 74,
    sunColor: new THREE.Color('#B8C7D8'),
    sunInt: 1.05,
    hemiSky: new THREE.Color('#6E7E90'),
    hemiGround: new THREE.Color('#343D32'),
    hemiInt: 0.85,
    cloudColor: new THREE.Color('#485360'),
    cloudOpacity: 0.78,
    windowGlow: 1.65,
  },
  twilight: {
    sunPos: new THREE.Vector3(-45, -3.6, -30),
    turbidity: 2.4,
    rayleigh: 0.42,
    mie: 0.005,
    fogColor: new THREE.Color('#18243E'),
    fogNear: 26,
    fogFar: 88,
    sunColor: new THREE.Color('#8FA9DC'),
    sunInt: 0.72,
    hemiSky: new THREE.Color('#2F4574'),
    hemiGround: new THREE.Color('#181B20'),
    hemiInt: 0.62,
    cloudColor: new THREE.Color('#344568'),
    cloudOpacity: 0.4,
    windowGlow: 2.85,
  },
};

function createSoftCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const puffs = [
    [68, 72, 46],
    [118, 56, 56],
    [172, 68, 48],
    [136, 78, 42],
  ];
  puffs.forEach(([x, y, r]) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.52)');
    g.addColorStop(0.55, 'rgba(245,245,248,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export type SkyMode = keyof typeof TARGETS;

export function ArchVizEnvironment({
  isMobile,
  skyMode,
  lightingStateRef,
}: {
  isMobile: boolean;
  skyMode: SkyMode;
  lightingStateRef: React.MutableRefObject<{ windowGlow: number }>;
}) {
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const bgRef = useRef<THREE.Color>(null);
  const cloudsRef = useRef<THREE.Group>(null);

  const cloudTex = useMemo(() => createSoftCloudTexture(), []);

  const cloudList = useMemo(() => {
    const count = isMobile ? 8 : 14;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const dist = 34 + (i % 4) * 12;
      return {
        x: Math.cos(a) * dist,
        y: 16 + (i % 3) * 5.2,
        z: Math.sin(a) * dist,
        scale: 18 + (i % 4) * 6,
      };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-3.2 * dt);
    const t = TARGETS[skyMode];

    if (sunRef.current) {
      sunRef.current.position.lerp(t.sunPos, alpha);
      sunRef.current.color.lerp(t.sunColor, alpha);
      sunRef.current.intensity = THREE.MathUtils.lerp(sunRef.current.intensity, t.sunInt, alpha);
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(t.hemiSky, alpha);
      hemiRef.current.groundColor.lerp(t.hemiGround, alpha);
      hemiRef.current.intensity = THREE.MathUtils.lerp(hemiRef.current.intensity, t.hemiInt, alpha);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(t.fogColor, alpha);
      fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, t.fogNear, alpha);
      fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, t.fogFar, alpha);
    }
    if (bgRef.current) bgRef.current.lerp(t.fogColor, alpha);

    lightingStateRef.current.windowGlow = THREE.MathUtils.lerp(
      lightingStateRef.current.windowGlow,
      t.windowGlow,
      alpha
    );

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.008;
      cloudsRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        mesh.lookAt(state.camera.position);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.color.lerp(t.cloudColor, alpha);
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, t.cloudOpacity * (0.75 + (i % 3) * 0.12), alpha);
      });
    }
  });

  const cur = TARGETS[skyMode];
  const isTwilight = skyMode === 'twilight';

  return (
    <>
      <color ref={bgRef} attach="background" args={['#E8D3B8']} />
      <fog ref={fogRef} attach="fog" args={['#E8D3B8', 34, 110]} />

      {/* Use rich indigo night dome gradient for true blue-hour twilight; physical Sky for day/golden/storm */}
      {isTwilight ? (
        <mesh scale={240}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#182746" side={THREE.BackSide} fog={false} />
        </mesh>
      ) : (
        <Sky
          distance={260}
          sunPosition={[cur.sunPos.x, cur.sunPos.y, cur.sunPos.z]}
          turbidity={cur.turbidity}
          rayleigh={cur.rayleigh}
          mieCoefficient={cur.mie}
          mieDirectionalG={0.8}
        />
      )}

      {/* Soft drifting volumetric horizon clouds */}
      <group ref={cloudsRef}>
        {cloudList.map((c, i) => (
          <mesh key={i} position={[c.x, c.y, c.z]}>
            <planeGeometry args={[c.scale, c.scale * 0.48]} />
            <meshBasicMaterial
              map={cloudTex}
              transparent
              opacity={0.5}
              depthWrite={false}
              color="#FFE8CE"
            />
          </mesh>
        ))}
      </group>

      <hemisphereLight ref={hemiRef} args={['#9AB5D4', '#5F5740', 0.95]} />
      <directionalLight
        ref={sunRef}
        position={[46, 13, 28]}
        intensity={2.9}
        color="#FFD29D"
        castShadow
        shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={4}
        shadow-camera-far={90}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
    </>
  );
}
