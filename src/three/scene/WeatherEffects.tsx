import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceState } from '../../state/experienceStore';

export function WeatherEffects({ particleScale }: { particleScale: number }) {
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const hailRef = useRef<THREE.InstancedMesh>(null);
  const splashRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const rainCount = Math.max(280, Math.round(780 * particleScale));
  const hailCount = Math.max(26, Math.round(64 * particleScale));
  const splashCount = Math.max(20, Math.round(48 * particleScale));

  const rainSeeds = useMemo(
    () =>
      Array.from({ length: rainCount }, (_, i) => ({
        x: (((i * 37) % 100) / 100 - 0.5) * 32,
        y: ((i * 61) % 100) / 7,
        z: (((i * 53) % 100) / 100 - 0.5) * 26,
        speed: 13.5 + (i % 6) * 1.4,
      })),
    [rainCount]
  );

  const hailSeeds = useMemo(
    () =>
      Array.from({ length: hailCount }, (_, i) => ({
        x: (((i * 31) % 100) / 100 - 0.5) * 16,
        y: 6 + ((i * 47) % 100) / 10,
        z: (((i * 43) % 100) / 100 - 0.5) * 12,
        vy: -(8.5 + (i % 4) * 1.2),
        vx: 1.2,
        bounced: false,
      })),
    [hailCount]
  );

  const splashes = useMemo(
    () =>
      Array.from({ length: splashCount }, (_, i) => ({
        x: -6 + ((i * 29) % 100) / 8,
        z: -3.2 + ((i * 41) % 100) / 15.5,
        age: (i / splashCount),
      })),
    [splashCount]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = experienceState.smoothProgress;
    const inWeather = p > 0.5 && p < 0.72;
    const mode = experienceState.weatherMode;

    // Rain streaks
    if (rainRef.current) {
      const show = inWeather && mode === 'rain';
      rainRef.current.visible = show;
      if (show) {
        for (let i = 0; i < rainCount; i++) {
          const s = rainSeeds[i];
          s.y -= s.speed * dt;
          s.x += s.speed * 0.2 * dt;
          if (s.y < 0.1) {
            s.y = 14 + (i % 5) * 0.8;
            s.x = (((i * 37) % 100) / 100 - 0.5) * 32;
          }
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, 0, 0.2);
          dummy.scale.set(0.022, 0.85, 0.022);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
        }
        rainRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Subtle rain splash ripples on roof & terrace
    if (splashRef.current) {
      const show = inWeather && mode === 'rain';
      splashRef.current.visible = show;
      if (show) {
        for (let i = 0; i < splashCount; i++) {
          const sp = splashes[i];
          sp.age = (sp.age + dt * 2.2) % 1;
          const roofY = 6.2 + (1 - Math.min(1, Math.abs(sp.z) / 3.8)) * 1.55;
          dummy.position.set(sp.x, roofY, sp.z);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.setScalar(0.35 + sp.age * 1.35);
          dummy.updateMatrix();
          splashRef.current.setMatrixAt(i, dummy.matrix);
        }
        splashRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Hailstones bouncing realistically off the main roof slope
    if (hailRef.current) {
      const show = inWeather && mode === 'hail';
      hailRef.current.visible = show;
      if (show) {
        for (let i = 0; i < hailCount; i++) {
          const h = hailSeeds[i];
          h.vy -= 14 * dt;
          h.x += h.vx * dt;
          h.y += h.vy * dt;

          const approxRoofY = h.x > -6.5 && h.x < 3.6 && Math.abs(h.z) < 4 ? 7.6 - Math.abs(h.z) * 0.42 : 0.1;
          if (h.y <= approxRoofY && h.vy < 0 && !h.bounced) {
            h.y = approxRoofY;
            h.vy = -h.vy * 0.45;
            h.vx = h.z >= 0 ? 1.8 : -1.8;
            h.bounced = true;
          }
          if (h.y < 0) {
            h.y = 14 + (i % 6);
            h.x = (((i * 31) % 100) / 100 - 0.5) * 16;
            h.vx = 1.1;
            h.vy = -(8.5 + (i % 4) * 1.1);
            h.bounced = false;
          }
          dummy.position.set(h.x, h.y, h.z);
          dummy.scale.setScalar(0.085);
          dummy.updateMatrix();
          hailRef.current.setMatrixAt(i, dummy.matrix);
        }
        hailRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <instancedMesh ref={rainRef} args={[undefined, undefined, rainCount]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#DCE8F4" transparent opacity={0.44} />
      </instancedMesh>
      <instancedMesh ref={splashRef} args={[undefined, undefined, splashCount]} visible={false}>
        <ringGeometry args={[0.08, 0.12, 16]} />
        <meshBasicMaterial color="#EBF3FA" transparent opacity={0.35} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={hailRef} args={[undefined, undefined, hailCount]} visible={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.18} metalness={0.15} />
      </instancedMesh>
    </group>
  );
}
