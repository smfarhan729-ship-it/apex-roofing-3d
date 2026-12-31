import type { RoofMaterialId, TimeOfDayId, WeatherModeId } from '../data/apexData';

export const experienceState = {
  scrollProgress: 0,
  smoothProgress: 0,
  scrollVelocity: 0,
  actIndex: 0,
  entered: false,

  pointerX: 0,
  pointerY: 0,

  // Live Studio & Weather controls
  materialId: 'slate' as RoofMaterialId,
  materialWaveProgress: 1, // 0 -> 1 staggered cascade wave animation on swap
  timeOfDay: 'golden' as TimeOfDayId,
  weatherMode: 'rain' as WeatherModeId,

  sfxEnabled: true,
};
