import type { ForgeMaterialId, StormModeId } from '../data/apexData';

/**
 * Shared mutable state read at 60 FPS inside R3F useFrame() without triggering React re-renders.
 */
export const experienceState = {
  // Scroll rail [0..1]
  scrollProgress: 0,
  smoothProgress: 0,
  scrollVelocity: 0,
  actIndex: 0,

  // Preloader & entry gate
  entered: false,
  enterBoost: 0, // 1 -> 0 rapid dive impulse after clicking ENTER EXPERIENCE

  // Normalized pointer [-1..1]
  pointerX: 0,
  pointerY: 0,

  // Interactive Act states
  materialId: 'obsidian' as ForgeMaterialId,
  materialRippleTime: 10, // resets to 0 on swap to trigger GLSL radial wave
  materialOriginX: 0,
  materialOriginZ: 0,
  prevMaterialId: 'obsidian' as ForgeMaterialId,

  stormMode: 'hurricane' as StormModeId,
  selectedProjectId: null as string | null,
  hoveredProjectId: null as string | null,

  // Audio state
  sfxEnabled: true,
};
