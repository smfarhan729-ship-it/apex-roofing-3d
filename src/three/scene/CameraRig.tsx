import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceState } from '../../state/experienceStore';
import { ORBIT_PROJECTS } from '../../data/apexData';

export const ORBIT_ANCHORS: THREE.Vector3[] = ORBIT_PROJECTS.map((_, i) => {
  const angle = (i / ORBIT_PROJECTS.length) * Math.PI * 2;
  const radius = 5.4;
  return new THREE.Vector3(
    Math.cos(angle) * radius,
    18.0 + (i - 1.5) * 1.45,
    Math.sin(angle) * radius
  );
});

export function CameraRig({ isMobile }: { isMobile: boolean }) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(0, 12.2, 13.0));
  const currentLook = useRef(new THREE.Vector3(0, 2.2, 0));
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  // Continuous 6-Act Catmull-Rom Camera Position Rail
  const camCurve = useMemo(() => {
    const zScale = isMobile ? 1.32 : 1.0;
    return new THREE.CatmullRomCurve3(
      [
        // Act 1 Start: High above storm clouds looking down toward monolith
        new THREE.Vector3(0.0, 11.4, 12.8 * zScale),
        // Act 1 End: Swoop low past kinetic split headline
        new THREE.Vector3(1.2, 2.6, 8.8 * zScale),
        // Act 2 Mid: Dramatic 180° orbit around exploding 5-layer roof + laser scan
        new THREE.Vector3(6.8, 2.8, 3.6 * zScale),
        new THREE.Vector3(4.2, 3.1, -7.2 * zScale),
        // Act 3: Heroic close glide showcasing the full GLSL Liquid Material Forge wave!
        new THREE.Vector3(-1.8, 3.85, 6.2 * zScale),
        new THREE.Vector3(2.2, 3.45, 5.8 * zScale),
        // Act 4: Storm Arena wind-tunnel dramatic side-three-quarter framing
        new THREE.Vector3(-5.8, 1.9, 6.2 * zScale),
        // Act 5: Pull upward into deep obsidian space housing 4 helical roof sculptures
        new THREE.Vector3(0.0, 19.2, 12.2 * zScale),
        // Act 5 End: Orbit slowly across spiral
        new THREE.Vector3(6.4, 18.6, 9.8 * zScale),
        // Act 6 Finale: Drop back to golden-hour architectural monument framing
        new THREE.Vector3(4.8, 2.1, 7.8 * zScale),
      ],
      false,
      'catmullrom',
      0.45
    );
  }, [isMobile]);

  // Paired LookAt Spline so camera glides frame the monolith cleanly above bottom HUD docks
  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 4.2, 0),                           // Act 1 clouds -> monolith
          new THREE.Vector3(0, 0.5, 0),                           // Act 1 monolith center
          new THREE.Vector3(0, 0.55, 0),                          // Act 2 laser explosion
          new THREE.Vector3(0, 0.55, 0),                          // Act 2 rear orbit
          new THREE.Vector3(0, isMobile ? -0.4 : 0.25, 0.2),      // Act 3 close forge slope
          new THREE.Vector3(0, isMobile ? -0.4 : 0.25, 0.1),      // Act 3 glide
          new THREE.Vector3(0.2, isMobile ? -0.45 : -0.1, 0),     // Act 4 storm tunnel
          new THREE.Vector3(0, 18.0, 0),                          // Act 5 helical spiral center
          new THREE.Vector3(0, 18.0, 0),                          // Act 5 spiral orbit
          new THREE.Vector3(0, isMobile ? -1.45 : -0.75, 0),      // Act 6 finale framed above dock
        ],
        false,
        'catmullrom',
        0.45
      ),
    [isMobile]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smooth scroll progress damping (cinema weight)
    experienceState.smoothProgress = THREE.MathUtils.lerp(
      experienceState.smoothProgress,
      experienceState.scrollProgress,
      1 - Math.exp(-5.0 * dt)
    );

    const p = THREE.MathUtils.clamp(experienceState.smoothProgress, 0, 1);

    // Decay entry dive boost impulse
    if (experienceState.enterBoost > 0.001) {
      experienceState.enterBoost *= Math.exp(-2.8 * dt);
    }

    // Check if an Act 5 sculpture is focused in drawer mode
    const selId = experienceState.selectedProjectId;
    if (selId && p > 0.65 && p < 0.92) {
      const idx = ORBIT_PROJECTS.findIndex((proj) => proj.id === selId);
      if (idx !== -1) {
        const angle = (idx / ORBIT_PROJECTS.length) * Math.PI * 2 + (p - 0.7) * Math.PI * 2.2;
        const radius = 5.4;
        const sx = Math.cos(angle) * radius;
        const sy = 18.0 + (idx - 1.5) * 1.45;
        const sz = Math.sin(angle) * radius;
        targetPos.set(sx + Math.cos(angle) * 3.1, sy + 0.9, sz + Math.sin(angle) * 3.1);
        targetLook.set(sx, sy, sz);
      } else {
        camCurve.getPointAt(p, targetPos);
        lookCurve.getPointAt(p, targetLook);
      }
    } else {
      camCurve.getPointAt(p, targetPos);
      lookCurve.getPointAt(p, targetLook);

      // Gentle pre-entry hover before ENTER EXPERIENCE is clicked
      if (!experienceState.entered) {
        const t = state.clock.elapsedTime;
        targetPos.set(Math.sin(t * 0.25) * 1.4, 12.6 + Math.cos(t * 0.3) * 0.35, 13.8);
        targetLook.set(0, 4.0, 0);
      } else {
        // Subtle pointer parallax
        targetPos.x += experienceState.pointerX * (isMobile ? 0.15 : 0.65);
        targetPos.y += experienceState.pointerY * (isMobile ? 0.1 : 0.38);

        // Micro camera dive surge right after clicking ENTER EXPERIENCE
        targetPos.y -= experienceState.enterBoost * 2.4;
        targetPos.z -= experienceState.enterBoost * 2.2;

        // Subtle wind tremor inside Act 4 Hurricane mode
        if (p > 0.52 && p < 0.7 && experienceState.stormMode === 'hurricane') {
          const t = state.clock.elapsedTime;
          targetPos.x += Math.sin(t * 19.0) * 0.045;
          targetPos.y += Math.cos(t * 23.0) * 0.032;
        }
      }
    }

    const alpha = 1 - Math.exp(-4.5 * dt);
    currentPos.current.lerp(targetPos, alpha);
    currentLook.current.lerp(targetLook, alpha);

    tempPos.copy(currentPos.current);
    tempLook.copy(currentLook.current);
    camera.position.copy(tempPos);
    camera.lookAt(tempLook);
  });

  return null;
}
