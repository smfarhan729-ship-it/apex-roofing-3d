import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceState } from '../../state/experienceStore';

export function CameraRig({ isMobile }: { isMobile: boolean }) {
  const { camera } = useThree();
  const curPos = useRef(new THREE.Vector3(18, 12.2, 26));
  const curLook = useRef(new THREE.Vector3(0.5, 3.2, 0));
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  const camCurve = useMemo(() => {
    const d = isMobile ? 1.32 : 1.0;
    return new THREE.CatmullRomCurve3(
      [
        // Act 1 Start: High golden-hour drone aerial overlooking estate
        new THREE.Vector3(18.5 * d, 11.8, 25.0 * d),
        // Act 1 End: Swoop gracefully down revealing estate & roofline
        new THREE.Vector3(9.8 * d, 5.4, 16.5 * d),
        // Act 2: Close inspection glide across the 5-layer architectural cutaway
        new THREE.Vector3(-4.2 * d, 8.8, 11.2 * d),
        new THREE.Vector3(3.2 * d, 8.2, 10.6 * d),
        // Act 3: Tight sunlit roof & upper timber facade Material Studio
        new THREE.Vector3(4.2 * d, 6.2, 9.8 * d),
        // Act 4: Wide dramatic overcast storm view over estate & lawn
        new THREE.Vector3(-12.5 * d, 6.4, 14.8 * d),
        // Act 5: Graceful orbit around right side & rear luxury terrace
        new THREE.Vector3(16.0 * d, 6.8, -5.0 * d),
        new THREE.Vector3(1.5 * d, 6.4, -17.2 * d),
        // Act 6: Heroic blue-hour twilight wide-angle finale above dock
        new THREE.Vector3(13.0 * d, 5.2, 18.2 * d),
      ],
      false,
      'catmullrom',
      0.45
    );
  }, [isMobile]);

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.4, 3.0, 0),
          new THREE.Vector3(0.8, 3.4, 0),
          new THREE.Vector3(-1.4, 6.8, 1.4),
          new THREE.Vector3(-1.2, 6.6, 1.2),
          new THREE.Vector3(-0.2, isMobile ? 4.2 : 5.2, 1.2),
          new THREE.Vector3(0.0, 3.6, 0),
          new THREE.Vector3(1.2, 3.5, 0),
          new THREE.Vector3(-1.2, 3.4, -1.0),
          new THREE.Vector3(1.2, isMobile ? 1.8 : 2.8, 0),
        ],
        false,
        'catmullrom',
        0.45
      ),
    [isMobile]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    experienceState.smoothProgress = THREE.MathUtils.lerp(
      experienceState.smoothProgress,
      experienceState.scrollProgress,
      1 - Math.exp(-4.6 * dt)
    );
    const p = THREE.MathUtils.clamp(experienceState.smoothProgress, 0, 1);

    if (!experienceState.entered) {
      const t = state.clock.elapsedTime;
      targetPos.set(17.5 + Math.sin(t * 0.22) * 1.4, 11.4 + Math.cos(t * 0.25) * 0.35, 24.5);
      targetLook.set(0.6, 3.2, 0);
    } else {
      camCurve.getPointAt(p, targetPos);
      lookCurve.getPointAt(p, targetLook);
      targetPos.x += experienceState.pointerX * (isMobile ? 0.15 : 0.75);
      targetPos.y += experienceState.pointerY * (isMobile ? 0.1 : 0.4);
    }

    const alpha = 1 - Math.exp(-4.2 * dt);
    curPos.current.lerp(targetPos, alpha);
    curLook.current.lerp(targetLook, alpha);
    camera.position.copy(curPos.current);
    camera.lookAt(curLook.current);
  });

  return null;
}
