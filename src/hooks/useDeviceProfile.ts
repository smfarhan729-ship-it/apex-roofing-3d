import { useEffect, useState } from 'react';

export interface DeviceProfile {
  isMobile: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  particleScale: number;
}

const getInitialProfile = (): DeviceProfile => {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTouch: false,
      reducedMotion: false,
      dpr: [1, 2],
      particleScale: 1,
    };
  }
  const isMobile = window.innerWidth < 768;
  const isTouch =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches ||
    'ontouchstart' in window;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    isMobile,
    isTouch,
    reducedMotion,
    dpr: isMobile || isTouch ? [1, 1.5] : [1, 2],
    particleScale: isMobile ? 0.42 : 1,
  };
};

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(getInitialProfile);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqTouch = window.matchMedia('(pointer: coarse)');

    const update = () => {
      const isMobile = window.innerWidth < 768;
      const isTouch = mqTouch.matches || window.matchMedia('(hover: none)').matches;
      const reducedMotion = mqMotion.matches;
      setProfile({
        isMobile,
        isTouch,
        reducedMotion,
        dpr: isMobile || isTouch ? [1, 1.5] : [1, 2],
        particleScale: isMobile ? 0.42 : 1,
      });
    };

    window.addEventListener('resize', update, { passive: true });
    mqMotion.addEventListener('change', update);
    mqTouch.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', update);
      mqMotion.removeEventListener('change', update);
      mqTouch.removeEventListener('change', update);
    };
  }, []);

  return profile;
}
