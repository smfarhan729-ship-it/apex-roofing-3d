import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceState } from '../../state/experienceStore';

/**
 * Generates a soft procedural radial cloud alpha texture (zero external PNG downloads).
 */
function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(130, 144, 168, 0.55)');
  grad.addColorStop(0.45, 'rgba(42, 48, 60, 0.34)');
  grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function StormAtmosphere({ particleScale }: { particleScale: number }) {
  const cloudGroupRef = useRef<THREE.Group>(null);
  const lightningRef = useRef<THREE.PointLight>(null);
  const dustRef = useRef<THREE.Points>(null);

  const cloudTex = useMemo(() => createCloudTexture(), []);

  const clouds = useMemo(() => {
    const count = Math.max(10, Math.round(22 * particleScale));
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const r = 3.2 + (i % 5) * 2.1;
      return {
        x: Math.cos(a) * r,
        y: 6.2 + (i % 4) * 1.15,
        z: Math.sin(a) * r - 1.5,
        scale: 5.5 + (i % 3) * 2.8,
        speed: 0.08 + (i % 4) * 0.03,
      };
    });
  }, [particleScale]);

  const dustGeo = useMemo(() => {
    const count = Math.max(160, Math.round(420 * particleScale));
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = Math.random() * 28 - 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleScale]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = experienceState.smoothProgress;

    if (cloudGroupRef.current) {
      cloudGroupRef.current.rotation.y += delta * 0.025;
      // Gently fade clouds as we fly deeper past Act 1
      const fade = 1 - THREE.MathUtils.smoothstep(p, 0.14, 0.3);
      cloudGroupRef.current.visible = fade > 0.02;
      cloudGroupRef.current.children.forEach((child, i) => {
        const m = child as THREE.Mesh;
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.52 * fade;
        m.position.x += Math.sin(t * clouds[i].speed + i) * 0.002;
      });
    }

    // Distant amber lightning pulses during Act 1 descent
    if (lightningRef.current) {
      const inAct1 = p < 0.24 ? 1 : 0;
      const pulse = Math.pow(Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 5.7)), 14);
      const flash = Math.pow(Math.max(0, Math.sin(t * 0.9 + 1.8)), 22);
      lightningRef.current.intensity = inAct1 * (pulse * 55 + flash * 35);
    }

    if (dustRef.current) {
      dustRef.current.rotation.y = t * 0.015;
    }
  });

  return (
    <group>
      {/* Volumetric Storm Clouds (Act 1 atmospheric entry) */}
      <group ref={cloudGroupRef}>
        {clouds.map((c, i) => (
          <mesh key={i} position={[c.x, c.y, c.z]} rotation={[-Math.PI / 2.2, 0, i * 0.4]}>
            <planeGeometry args={[c.scale, c.scale * 0.72]} />
            <meshBasicMaterial
              map={cloudTex}
              transparent
              opacity={0.5}
              depthWrite={false}
              side={THREE.DoubleSide}
              color={i % 3 === 0 ? '#6C7A90' : '#323846'}
            />
          </mesh>
        ))}
      </group>

      {/* Distant electric amber lightning flash */}
      <pointLight
        ref={lightningRef}
        position={[-7, 11, -9]}
        color="#F59E0B"
        intensity={0}
        distance={36}
        decay={1.8}
      />

      {/* Persistent floating obsidian atmospheric particles */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          color="#94A3B8"
          size={0.055}
          transparent
          opacity={0.42}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
