import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceState } from '../../state/experienceStore';

export function StormArena({ particleScale }: { particleScale: number }) {
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const windRef = useRef<THREE.InstancedMesh>(null);
  const hailRef = useRef<THREE.InstancedMesh>(null);
  const solarRef = useRef<THREE.InstancedMesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const rainCount = Math.max(220, Math.round(620 * particleScale));
  const windCount = Math.max(48, Math.round(120 * particleScale));
  const hailCount = Math.max(20, Math.round(52 * particleScale));
  const solarCount = Math.max(30, Math.round(76 * particleScale));

  const rainSeeds = useMemo(
    () =>
      Array.from({ length: rainCount }, (_, i) => ({
        x: ((i * 37) % 100) / 10 - 5,
        y: ((i * 71) % 100) / 16 - 1.5,
        z: ((i * 53) % 100) / 16 - 3.1,
        speed: 9.5 + (i % 7) * 1.1,
      })),
    [rainCount]
  );

  const windSeeds = useMemo(
    () =>
      Array.from({ length: windCount }, (_, i) => ({
        x: -6.5 + (i / windCount) * 13,
        y: -0.2 + ((i * 43) % 100) / 36,
        z: (((i * 29) % 100) / 100 - 0.5) * 4.4,
        speed: 6.5 + (i % 6) * 1.15,
        len: 0.75 + (i % 5) * 0.25,
      })),
    [windCount]
  );

  const hailSeeds = useMemo(
    () =>
      Array.from({ length: hailCount }, (_, i) => ({
        x: (((i * 31) % 100) / 100 - 0.5) * 5.2,
        y: 2.0 + ((i * 61) % 100) / 18,
        z: (((i * 47) % 100) / 100 - 0.5) * 3.4,
        vx: 0.7,
        vy: -(5.2 + (i % 5) * 0.7),
        bounced: false,
      })),
    [hailCount]
  );

  const solarSeeds = useMemo(
    () =>
      Array.from({ length: solarCount }, (_, i) => ({
        x: (((i * 23) % 100) / 100 - 0.5) * 4.6,
        z: (((i * 41) % 100) / 100 - 0.5) * 3.0,
        phase: (i / solarCount) * 4.2,
        speed: 2.6 + (i % 5) * 0.35,
      })),
    [solarCount]
  );

  const sparkAge = useRef(1);
  const sparkPos = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = experienceState.smoothProgress;
    const active = p > 0.49 && p < 0.73;
    const mode = experienceState.stormMode;
    const t = state.clock.elapsedTime;

    // 1. Rain Streaks (visible in Hurricane mode)
    if (rainRef.current) {
      const show = active && mode === 'hurricane';
      rainRef.current.visible = show;
      if (show) {
        for (let i = 0; i < rainCount; i++) {
          const s = rainSeeds[i];
          s.y -= s.speed * dt;
          s.x += s.speed * 0.32 * dt;
          if (s.y < -1.8) {
            s.y = 4.5 + (i % 5) * 0.4;
            s.x = ((i * 37 + Math.floor(t * 20)) % 100) / 10 - 6.0;
          }
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, 0, 0.32);
          dummy.scale.set(0.015, 0.55, 0.015);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
        }
        rainRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 2. Aerodynamic Glowing Wind Ribbons (visible in Hurricane mode)
    if (windRef.current) {
      const show = active && mode === 'hurricane';
      windRef.current.visible = show;
      if (show) {
        for (let i = 0; i < windCount; i++) {
          const s = windSeeds[i];
          s.x += s.speed * dt;
          if (s.x > 6.8) s.x = -6.8;
          // Deflect upward smoothly over roof monolith peak
          const bump = Math.exp(-Math.pow(s.x * 0.46, 2)) * 1.45;
          const y = s.y + bump + Math.sin(t * 5.0 + s.x + i) * 0.08;
          dummy.position.set(s.x, y, s.z);
          dummy.rotation.set(0, 0, -s.x * 0.09);
          dummy.scale.set(s.len, 0.022, 0.022);
          dummy.updateMatrix();
          windRef.current.setMatrixAt(i, dummy.matrix);
        }
        windRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 3. Class-4 Hail Impact Spheres + Deflection Sparks
    if (hailRef.current) {
      const show = active && mode === 'hail';
      hailRef.current.visible = show;
      if (show) {
        for (let i = 0; i < hailCount; i++) {
          const s = hailSeeds[i];
          s.vy -= 11.5 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          // Approximate sloped roof collision envelope
          const roofH = 1.05 - Math.abs(s.z) * 0.45;
          if (Math.abs(s.x) < 2.35 && Math.abs(s.z) < 2.0 && s.y <= roofH && s.vy < 0 && !s.bounced) {
            s.y = roofH;
            s.vy = -s.vy * 0.56;
            s.vx = (s.z >= 0 ? 1.8 : -1.8) + (i % 3) * 0.4;
            s.bounced = true;
            sparkPos.current.set(s.x, roofH + 0.04, s.z);
            sparkAge.current = 0;
          }
          if (s.y < -2.4 || Math.abs(s.x) > 6.5) {
            s.x = (((i * 31 + Math.floor(t * 15)) % 100) / 100 - 0.5) * 4.8;
            s.y = 4.6 + (i % 6) * 0.45;
            s.vx = 0.4;
            s.vy = -(4.8 + (i % 4) * 0.8);
            s.bounced = false;
          }
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(s.x * 2, s.y * 2, 0);
          dummy.scale.setScalar(0.075);
          dummy.updateMatrix();
          hailRef.current.setMatrixAt(i, dummy.matrix);
        }
        hailRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (sparkRef.current) {
      const show = active && mode === 'hail' && sparkAge.current < 1;
      sparkRef.current.visible = show;
      if (show) {
        sparkAge.current = Math.min(1, sparkAge.current + dt * 3.2);
        sparkRef.current.position.copy(sparkPos.current);
        sparkRef.current.rotation.set(-Math.PI / 2, 0, 0);
        sparkRef.current.scale.setScalar(0.5 + sparkAge.current * 2.8);
        (sparkRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - sparkAge.current) * 0.9;
      }
    }

    // 4. Solar Heat Shield Radiant IR Reflection Rays
    if (solarRef.current) {
      const show = active && mode === 'solar';
      solarRef.current.visible = show;
      if (show) {
        for (let i = 0; i < solarCount; i++) {
          const r = solarSeeds[i];
          r.phase = (r.phase + dt * r.speed) % 4.2;
          const roofH = 1.0 - Math.abs(r.z) * 0.42;
          if (r.phase < 2.1) {
            const d = (2.1 - r.phase) * 1.45;
            dummy.position.set(r.x - d * 0.25, roofH + d, r.z);
            dummy.rotation.set(0, 0, -0.25);
            dummy.scale.set(0.025, 0.72, 0.025);
          } else {
            const d = (r.phase - 2.1) * 1.55;
            dummy.position.set(r.x + d * 0.48, roofH + d * 0.95, r.z);
            dummy.rotation.set(0, 0, 0.48);
            dummy.scale.set(0.022, 0.54, 0.022);
          }
          dummy.updateMatrix();
          solarRef.current.setMatrixAt(i, dummy.matrix);
        }
        solarRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <instancedMesh ref={rainRef} args={[undefined, undefined, rainCount]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#93C5FD" transparent opacity={0.48} />
      </instancedMesh>
      <instancedMesh ref={windRef} args={[undefined, undefined, windCount]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.58} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={hailRef} args={[undefined, undefined, hailCount]} visible={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.18} metalness={0.25} emissive="#94A3B8" emissiveIntensity={0.35} />
      </instancedMesh>
      <mesh ref={sparkRef} visible={false}>
        <ringGeometry args={[0.14, 0.19, 24]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <instancedMesh ref={solarRef} args={[undefined, undefined, solarCount]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#FBBF24" transparent opacity={0.78} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
