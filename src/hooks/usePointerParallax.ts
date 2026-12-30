import { useEffect, useRef } from 'react';

export interface ParallaxRef {
  current: { x: number; y: number };
}

export function usePointerParallax(enabled: boolean): ParallaxRef {
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) {
      target.current.x = 0;
      target.current.y = 0;
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      target.current.x = Math.max(-1, Math.min(1, e.gamma / 30));
      target.current.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    if (typeof DeviceOrientationEvent !== 'undefined' && 'requestPermission' in DeviceOrientationEvent === false) {
      window.addEventListener('deviceorientation', onOrientation, { passive: true });
    }

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [enabled]);

  return target;
}
