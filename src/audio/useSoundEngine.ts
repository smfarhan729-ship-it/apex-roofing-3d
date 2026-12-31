import { useCallback, useEffect, useRef } from 'react';
import { experienceState } from '../state/experienceStore';

interface AmbientNodes {
  ctx: AudioContext;
  master: GainNode;
  breezeGain: GainNode;
  breezeFilter: BiquadFilterNode;
  rainGain: GainNode;
  rainFilter: BiquadFilterNode;
}

/**
 * Subtle realistic ambient Web Audio API engine (zero external audio files, zero music, zero sci-fi hums).
 * Provides: soft outdoor wind breeze, gentle rain shower during Act 4 / storm weather, and crisp tactile clicks.
 */
export function useSoundEngine(enabled: boolean) {
  const nodesRef = useRef<AmbientNodes | null>(null);
  const rafRef = useRef<number>(0);

  const unlock = useCallback(() => {
    try {
      if (nodesRef.current) {
        if (nodesRef.current.ctx.state === 'suspended') {
          nodesRef.current.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = enabled ? 0.45 : 0;
      master.connect(ctx.destination);

      // 3-second pink-ish filtered noise buffer for natural outdoor breeze & rain
      const len = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 0.7;
      }

      // 1. Soft Outdoor Wind Breeze
      const breezeSrc = ctx.createBufferSource();
      breezeSrc.buffer = buffer;
      breezeSrc.loop = true;
      const breezeFilter = ctx.createBiquadFilter();
      breezeFilter.type = 'lowpass';
      breezeFilter.frequency.value = 320;
      breezeFilter.Q.value = 0.5;
      const breezeGain = ctx.createGain();
      breezeGain.gain.value = 0;
      breezeSrc.connect(breezeFilter);
      breezeFilter.connect(breezeGain);
      breezeGain.connect(master);
      breezeSrc.start();

      // 2. Gentle Rain Shower (Act 4 Heavy Rain / Hailstorm)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = buffer;
      rainSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1850;
      rainFilter.Q.value = 0.65;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();

      nodesRef.current = { ctx, master, breezeGain, breezeFilter, rainGain, rainFilter };
    } catch {
      // Ignore if AudioContext is restricted
    }
  }, [enabled]);

  useEffect(() => {
    experienceState.sfxEnabled = enabled;
    const n = nodesRef.current;
    if (!n) return;
    n.master.gain.setTargetAtTime(enabled ? 0.45 : 0, n.ctx.currentTime, 0.08);
  }, [enabled]);

  useEffect(() => {
    const tick = () => {
      const n = nodesRef.current;
      if (n && n.ctx.state === 'running' && experienceState.sfxEnabled && experienceState.entered) {
        const now = n.ctx.currentTime;
        const p = experienceState.smoothProgress;
        const vel = Math.min(1, Math.abs(experienceState.scrollVelocity) * 20);

        // Soft breeze scales gently when gliding through the estate
        const breezeTarget = 0.025 + vel * 0.055;
        n.breezeGain.gain.setTargetAtTime(breezeTarget, now, 0.14);
        n.breezeFilter.frequency.setTargetAtTime(280 + vel * 340, now, 0.14);

        // Gentle rain ambience ONLY during Act 4 when weather is rain or hail
        const inWeather = p >= 0.5 && p <= 0.72;
        const rainEnv = inWeather ? Math.sin(((p - 0.5) / 0.22) * Math.PI) : 0;
        const isWet = experienceState.weatherMode !== 'clear';
        const targetRain = isWet ? rainEnv * (experienceState.weatherMode === 'hail' ? 0.14 : 0.11) : 0;
        n.rainGain.gain.setTargetAtTime(targetRain, now, 0.2);
        n.rainFilter.frequency.setTargetAtTime(
          experienceState.weatherMode === 'hail' ? 2400 : 1750,
          now,
          0.2
        );
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (nodesRef.current) {
        nodesRef.current.ctx.close().catch(() => {});
        nodesRef.current = null;
      }
    };
  }, []);

  // Subtle crisp tactile UI click (like a fine camera shutter / switch)
  const playClick = useCallback(() => {
    const n = nodesRef.current;
    if (!n || !experienceState.sfxEnabled || n.ctx.state !== 'running') return;
    const now = n.ctx.currentTime;
    const osc = n.ctx.createOscillator();
    const g = n.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.032);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    osc.connect(g);
    g.connect(n.master);
    osc.start(now);
    osc.stop(now + 0.045);
  }, []);

  return { unlock, playClick };
}
