import { useCallback, useEffect, useRef } from 'react';
import { experienceState } from '../state/experienceStore';
import type { StormModeId } from '../data/apexData';

interface AudioNodes {
  ctx: AudioContext;
  master: GainNode;
  scrollGain: GainNode;
  scrollFilter: BiquadFilterNode;
  laserGain: GainNode;
  laserOsc: OscillatorNode;
  stormGain: GainNode;
  stormFilter: BiquadFilterNode;
}

/**
 * Zero-asset procedural Web Audio API sound engine.
 * Synthesizes subtle tactile SFX: scroll whoosh, Act 2 laser scan hum,
 * Act 3 material swap click/chime, Act 4 storm wind/rain ambience, and magnetic thuds.
 */
export function useSoundEngine(enabled: boolean) {
  const nodesRef = useRef<AudioNodes | null>(null);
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
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = enabled ? 0.5 : 0;
      master.connect(ctx.destination);

      // Shared white-noise buffer (2 seconds)
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // 1. Scroll Velocity Whoosh (low-pass filtered noise)
      const scrollSrc = ctx.createBufferSource();
      scrollSrc.buffer = noiseBuf;
      scrollSrc.loop = true;
      const scrollFilter = ctx.createBiquadFilter();
      scrollFilter.type = 'lowpass';
      scrollFilter.frequency.value = 180;
      scrollFilter.Q.value = 0.8;
      const scrollGain = ctx.createGain();
      scrollGain.gain.value = 0;
      scrollSrc.connect(scrollFilter);
      scrollFilter.connect(scrollGain);
      scrollGain.connect(master);
      scrollSrc.start();

      // 2. Act 2 Laser Scan Hum
      const laserOsc = ctx.createOscillator();
      laserOsc.type = 'triangle';
      laserOsc.frequency.value = 68;
      const laserFilter = ctx.createBiquadFilter();
      laserFilter.type = 'lowpass';
      laserFilter.frequency.value = 240;
      const laserGain = ctx.createGain();
      laserGain.gain.value = 0;
      laserOsc.connect(laserFilter);
      laserFilter.connect(laserGain);
      laserGain.connect(master);
      laserOsc.start();

      // 3. Act 4 Storm Arena Ambience (band/low-pass noise)
      const stormSrc = ctx.createBufferSource();
      stormSrc.buffer = noiseBuf;
      stormSrc.loop = true;
      const stormFilter = ctx.createBiquadFilter();
      stormFilter.type = 'bandpass';
      stormFilter.frequency.value = 320;
      stormFilter.Q.value = 0.7;
      const stormGain = ctx.createGain();
      stormGain.gain.value = 0;
      stormSrc.connect(stormFilter);
      stormFilter.connect(stormGain);
      stormGain.connect(master);
      stormSrc.start();

      nodesRef.current = {
        ctx,
        master,
        scrollGain,
        scrollFilter,
        laserGain,
        laserOsc,
        stormGain,
        stormFilter,
      };
    } catch {
      // Fail silently on restricted browsers
    }
  }, [enabled]);

  // Sync mute state smoothly
  useEffect(() => {
    experienceState.sfxEnabled = enabled;
    const n = nodesRef.current;
    if (!n) return;
    n.master.gain.setTargetAtTime(enabled ? 0.5 : 0, n.ctx.currentTime, 0.08);
  }, [enabled]);

  // Continuous modulation loop bound to scroll progress & velocity
  useEffect(() => {
    const tick = () => {
      const n = nodesRef.current;
      if (n && n.ctx.state === 'running' && experienceState.sfxEnabled) {
        const now = n.ctx.currentTime;
        const p = experienceState.smoothProgress;
        const vel = Math.min(1, Math.abs(experienceState.scrollVelocity) * 28);

        // Scroll whoosh
        n.scrollGain.gain.setTargetAtTime(vel * 0.075, now, 0.06);
        n.scrollFilter.frequency.setTargetAtTime(140 + vel * 680, now, 0.06);

        // Act 2 Laser Hum (0.16..0.34)
        const inLaser = p > 0.16 && p < 0.34;
        const laserEnv = inLaser ? Math.sin(((p - 0.16) / 0.18) * Math.PI) : 0;
        n.laserGain.gain.setTargetAtTime(laserEnv * 0.065, now, 0.08);
        n.laserOsc.frequency.setTargetAtTime(58 + laserEnv * 44, now, 0.08);

        // Act 4 Storm Ambience (0.52..0.70)
        const inStorm = p > 0.51 && p < 0.71;
        const stormEnv = inStorm ? Math.sin(((p - 0.51) / 0.2) * Math.PI) : 0;
        const mode: StormModeId = experienceState.stormMode;
        const freq = mode === 'hurricane' ? 380 : mode === 'hail' ? 920 : 180;
        const gainScale = mode === 'solar' ? 0.025 : mode === 'hail' ? 0.095 : 0.085;
        n.stormGain.gain.setTargetAtTime(stormEnv * gainScale, now, 0.14);
        n.stormFilter.frequency.setTargetAtTime(freq, now, 0.16);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (nodesRef.current) {
        nodesRef.current.ctx.close().catch(() => {});
        nodesRef.current = null;
      }
    };
  }, []);

  const playMaterialSwap = useCallback((freq = 260) => {
    const n = nodesRef.current;
    if (!n || !experienceState.sfxEnabled || n.ctx.state !== 'running') return;
    const now = n.ctx.currentTime;

    // Tactile transient click
    const click = n.ctx.createOscillator();
    const clickGain = n.ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(1100, now);
    click.frequency.exponentialRampToValueAtTime(220, now + 0.04);
    clickGain.gain.setValueAtTime(0.14, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    click.connect(clickGain);
    clickGain.connect(n.master);
    click.start(now);
    click.stop(now + 0.06);

    // Resonant metallic harmonic chime
    const chime = n.ctx.createOscillator();
    const chimeGain = n.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq, now);
    chime.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.42);
    chimeGain.gain.setValueAtTime(0.09, now);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    chime.connect(chimeGain);
    chimeGain.connect(n.master);
    chime.start(now);
    chime.stop(now + 0.55);
  }, []);

  const playMagneticThud = useCallback((intensity = 1) => {
    const n = nodesRef.current;
    if (!n || !experienceState.sfxEnabled || n.ctx.state !== 'running') return;
    const now = n.ctx.currentTime;

    const osc = n.ctx.createOscillator();
    const g = n.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    g.gain.setValueAtTime(0.18 * intensity, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(n.master);
    osc.start(now);
    osc.stop(now + 0.28);
  }, []);

  const playStormSwitch = useCallback(() => {
    const n = nodesRef.current;
    if (!n || !experienceState.sfxEnabled || n.ctx.state !== 'running') return;
    const now = n.ctx.currentTime;

    const osc = n.ctx.createOscillator();
    const g = n.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.08);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(n.master);
    osc.start(now);
    osc.stop(now + 0.14);
  }, []);

  return { unlock, playMaterialSwap, playMagneticThud, playStormSwitch };
}
