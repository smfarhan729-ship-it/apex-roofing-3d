import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExperienceCanvas } from './three/scene/ExperienceCanvas';
import { Preloader } from './components/Preloader';
import { CinemaHUD } from './components/CinemaHUD';
import { ForgeControls } from './components/ForgeControls';
import { StormControls } from './components/StormControls';
import { ProjectDrawer } from './components/ProjectDrawer';
import { FinaleDock } from './components/FinaleDock';
import { WebGLErrorBoundary } from './components/ui/WebGLErrorBoundary';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { useSoundEngine } from './audio/useSoundEngine';
import { experienceState } from './state/experienceStore';
import {
  ACTS,
  type ForgeMaterialId,
  type OrbitProject,
  type StormModeId,
} from './data/apexData';

gsap.registerPlugin(ScrollTrigger);

function getActFromProgress(p: number): number {
  for (let i = ACTS.length - 1; i >= 0; i--) {
    if (p >= ACTS[i].range[0]) return i;
  }
  return 0;
}

export default function App() {
  const profile = useDeviceProfile();
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lastActRef = useRef(0);

  const [entered, setEntered] = useState(false);
  const [preloaderMounted, setPreloaderMounted] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [hudProgress, setHudProgress] = useState(0);
  const [actIndex, setActIndex] = useState(0);
  const [materialId, setMaterialId] = useState<ForgeMaterialId>('obsidian');
  const [stormMode, setStormMode] = useState<StormModeId>('hurricane');
  const [selectedProject, setSelectedProject] = useState<OrbitProject | null>(null);

  const { unlock, playMaterialSwap, playMagneticThud, playStormSwitch } =
    useSoundEngine(sfxEnabled);

  // Sync pointer coords for subtle 3D camera parallax
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      experienceState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      experienceState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  // Initialize Lenis + GSAP ScrollTrigger scrub rail
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: Lenis) => {
      ScrollTrigger.update();
      experienceState.scrollProgress = Math.min(1, Math.max(0, e.progress));
      experienceState.scrollVelocity = e.velocity;
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: scrollTrackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        experienceState.scrollProgress = self.progress;
      },
    });

    // Low-frequency HUD sync (updates React only smoothly, never blocking 60fps WebGL)
    let rafId = 0;
    let lastHud = 0;
    const syncHud = (now: number) => {
      if (now - lastHud > 45) {
        lastHud = now;
        const p = experienceState.smoothProgress;
        const nextAct = getActFromProgress(p);
        setHudProgress(p);
        setActIndex(nextAct);

        // Deep magnetic thud upon entering Act 6 Reassembly!
        if (nextAct === 5 && lastActRef.current !== 5 && experienceState.entered) {
          playMagneticThud(1.1);
        }
        lastActRef.current = nextAct;
      }
      rafId = requestAnimationFrame(syncHud);
    };
    rafId = requestAnimationFrame(syncHud);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [playMagneticThud]);

  const handleEnter = useCallback(() => {
    unlock();
    experienceState.entered = true;
    experienceState.enterBoost = 1.0;
    setEntered(true);
    playMagneticThud(0.8);
    window.setTimeout(() => setPreloaderMounted(false), 760);
  }, [unlock, playMagneticThud]);

  const handleToggleSfx = useCallback(() => {
    unlock();
    setSfxEnabled((v) => !v);
  }, [unlock]);

  const handleJumpToAct = useCallback((targetProgress: number) => {
    setSelectedProject(null);
    experienceState.selectedProjectId = null;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const y = targetProgress * maxScroll;
    experienceState.scrollProgress = targetProgress;
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(y, { duration: 1.2, force: true });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const handleSelectMaterial = useCallback(
    (id: ForgeMaterialId, freq: number) => {
      unlock();
      setMaterialId(id);
      experienceState.materialId = id;
      playMaterialSwap(freq);
    },
    [unlock, playMaterialSwap]
  );

  const handleSelectStorm = useCallback(
    (id: StormModeId) => {
      unlock();
      setStormMode(id);
      experienceState.stormMode = id;
      playStormSwitch();
    },
    [unlock, playStormSwitch]
  );

  const handleSelectProject = useCallback(
    (project: OrbitProject) => {
      unlock();
      setSelectedProject(project);
      experienceState.selectedProjectId = project.id;
      playMagneticThud(0.55);
      // If user clicked a sculpture pill while outside Act 5, gently frame Act 5
      if (experienceState.scrollProgress < 0.7 || experienceState.scrollProgress > 0.88) {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        lenisRef.current?.scrollTo(0.79 * maxScroll, { duration: 1.1 });
      }
    },
    [unlock, playMagneticThud]
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedProject(null);
    experienceState.selectedProjectId = null;
    lenisRef.current?.start();
  }, []);

  return (
    <div className="relative bg-[#050507] text-[#F8FAFC] scroll-rail">
      {/* SINGLE PERSISTENT FULL-SCREEN 3D WEBGL CANVAS */}
      <WebGLErrorBoundary label="APEX 3D Cinema Viewport">
        <ExperienceCanvas
          profile={profile}
          onSelectProject={handleSelectProject}
        />
      </WebGLErrorBoundary>

      {/* FLOATING EDITORIAL CINEMA HUD */}
      <CinemaHUD
        progress={hudProgress}
        actIndex={actIndex}
        sfxEnabled={sfxEnabled}
        entered={entered}
        onToggleSfx={handleToggleSfx}
        onJumpToAct={handleJumpToAct}
        onSelectProject={handleSelectProject}
        selectedProjectId={selectedProject?.id ?? null}
      />

      {/* ACT 3: LIQUID MATERIAL FORGE SELECTOR */}
      <ForgeControls
        visible={entered && actIndex === 2}
        activeMaterial={materialId}
        onSelect={handleSelectMaterial}
      />

      {/* ACT 4: 3D STORM ARENA CONTROLS */}
      <StormControls
        visible={entered && actIndex === 3}
        activeMode={stormMode}
        onSelect={handleSelectStorm}
      />

      {/* ACT 5: GLASSMORPHIC CASE-STUDY DRAWER */}
      <ProjectDrawer
        project={selectedProject}
        onClose={handleCloseDrawer}
        onJumpToFinale={() => handleJumpToAct(0.96)}
      />

      {/* ACT 6: MAGNETIC-LOCK CONSULTATION DOCK */}
      <FinaleDock
        visible={entered && actIndex === 5 && !selectedProject}
        onFieldLock={() => {
          unlock();
          playMagneticThud(0.42);
        }}
      />

      {/* VIRTUAL 650VH SCROLL RAIL (pointer-events: none so 3D sculpture clicks pass cleanly through!) */}
      <main
        ref={scrollTrackRef}
        aria-label="6-Act 3D Scroll Journey"
        className="relative z-10 h-[650vh] w-full pointer-events-none scroll-rail"
      />

      {/* OBSIDIAN 3D WIREFRAME PRELOADER */}
      {preloaderMounted && <Preloader onEnter={handleEnter} />}
    </div>
  );
}
