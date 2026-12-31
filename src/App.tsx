import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExperienceCanvas } from './three/scene/ExperienceCanvas';
import { Preloader } from './components/Preloader';
import { CinemaHUD } from './components/CinemaHUD';
import { ProjectDrawer } from './components/ProjectDrawer';
import { FinaleDock } from './components/FinaleDock';
import { WebGLErrorBoundary } from './components/ui/WebGLErrorBoundary';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { useSoundEngine } from './audio/useSoundEngine';
import { experienceState } from './state/experienceStore';
import type { SkyMode } from './three/scene/ArchVizEnvironment';
import {
  ACTS,
  type EstateCaseStudy,
  type RoofMaterialId,
  type TimeOfDayId,
  type WeatherModeId,
} from './data/apexData';

gsap.registerPlugin(ScrollTrigger);

function getActIndex(p: number): number {
  for (let i = ACTS.length - 1; i >= 0; i--) {
    if (p >= ACTS[i].range[0]) return i;
  }
  return 0;
}

export default function App() {
  const profile = useDeviceProfile();
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [entered, setEntered] = useState(false);
  const [preloaderMounted, setPreloaderMounted] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [progress, setProgress] = useState(0);
  const [actIndex, setActIndex] = useState(0);
  const [material, setMaterial] = useState<RoofMaterialId>('slate');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>('golden');
  const [weatherMode, setWeatherMode] = useState<WeatherModeId>('rain');
  const [selectedProject, setSelectedProject] = useState<EstateCaseStudy | null>(null);

  const { unlock, playClick } = useSoundEngine(sfxEnabled);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      experienceState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      experienceState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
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

    const onTick = (time: number) => lenis.raf(time * 1000);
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

    let rafId = 0;
    let lastUpdate = 0;
    const sync = (now: number) => {
      if (now - lastUpdate > 45) {
        lastUpdate = now;
        const p = experienceState.smoothProgress;
        setProgress(p);
        setActIndex(getActIndex(p));
      }
      rafId = requestAnimationFrame(sync);
    };
    rafId = requestAnimationFrame(sync);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleEnter = useCallback(() => {
    unlock();
    playClick();
    experienceState.entered = true;
    setEntered(true);
    window.setTimeout(() => setPreloaderMounted(false), 740);
  }, [unlock, playClick]);

  const handleToggleSfx = useCallback(() => {
    unlock();
    playClick();
    setSfxEnabled((v) => !v);
  }, [unlock, playClick]);

  const handleJumpToAct = useCallback((target: number) => {
    playClick();
    setSelectedProject(null);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const y = target * maxScroll;
    experienceState.scrollProgress = target;
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(y, { duration: 1.2, force: true });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, [playClick]);

  const handleSelectMaterial = useCallback(
    (id: RoofMaterialId) => {
      unlock();
      playClick();
      setMaterial(id);
      experienceState.materialId = id;
    },
    [unlock, playClick]
  );

  const handleSelectTime = useCallback(
    (id: TimeOfDayId) => {
      unlock();
      playClick();
      setTimeOfDay(id);
      experienceState.timeOfDay = id;
    },
    [unlock, playClick]
  );

  const handleSelectWeather = useCallback(
    (id: WeatherModeId) => {
      unlock();
      playClick();
      setWeatherMode(id);
      experienceState.weatherMode = id;
    },
    [unlock, playClick]
  );

  const handleSelectProject = useCallback(
    (p: EstateCaseStudy) => {
      unlock();
      playClick();
      setSelectedProject(p);
    },
    [unlock, playClick]
  );

  // Derive active physical sky mode from current Act & user controls
  const skyMode: SkyMode =
    actIndex === 5
      ? 'twilight'
      : actIndex === 3
        ? weatherMode === 'clear'
          ? 'noon'
          : 'storm'
        : actIndex === 2
          ? timeOfDay
          : 'golden';

  const isDarkBackdrop = skyMode === 'dusk' || skyMode === 'twilight' || skyMode === 'storm';

  return (
    <div className="relative bg-[#141414] scroll-rail">
      {/* Persistent Full-Screen Photorealistic ArchViz 3D Canvas */}
      <WebGLErrorBoundary label="APEX Architectural Estate Viewport">
        <ExperienceCanvas
          profile={profile}
          material={material}
          skyMode={skyMode}
        />
      </WebGLErrorBoundary>

      {/* Luxury Editorial Frosted-Glass HUD */}
      <CinemaHUD
        entered={entered}
        progress={progress}
        actIndex={actIndex}
        isDarkBackdrop={isDarkBackdrop}
        sfxEnabled={sfxEnabled}
        material={material}
        timeOfDay={timeOfDay}
        weatherMode={weatherMode}
        selectedProject={selectedProject}
        onToggleSfx={handleToggleSfx}
        onJumpToAct={handleJumpToAct}
        onSelectMaterial={handleSelectMaterial}
        onSelectTime={handleSelectTime}
        onSelectWeather={handleSelectWeather}
        onSelectProject={handleSelectProject}
      />

      {/* Act 5 Estate Case-Study Detail Drawer */}
      <ProjectDrawer
        project={selectedProject}
        onClose={() => {
          setSelectedProject(null);
          lenisRef.current?.start();
        }}
        onJumpToConsultation={() => handleJumpToAct(0.95)}
      />

      {/* Act 6 Twilight Consultation & Free Estimate Dock */}
      <FinaleDock
        visible={entered && actIndex === 5 && !selectedProject}
        onClickSound={() => {
          unlock();
          playClick();
        }}
      />

      {/* Virtual 620vh Drone Scroll Rail */}
      <main
        ref={scrollTrackRef}
        aria-label="6-Act Luxury Estate Drone Tour"
        className="relative z-10 h-[620vh] w-full pointer-events-none scroll-rail"
      />

      {/* Minimal Luxury Architectural Preloader */}
      {preloaderMounted && <Preloader onEnter={handleEnter} />}
    </div>
  );
}
