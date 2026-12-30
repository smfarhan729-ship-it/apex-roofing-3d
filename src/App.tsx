import { useEffect, useState } from 'react';
import { Navbar } from './components/ui/Navbar';
import { GrainOverlay } from './components/ui/GrainOverlay';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { MagneticCursor } from './components/ui/MagneticCursor';
import { HeroSection } from './components/sections/HeroSection';
import { CraftsmanshipSection } from './components/sections/CraftsmanshipSection';
import { VisualizerSection } from './components/sections/VisualizerSection';
import { WeatherLabSection } from './components/sections/WeatherLabSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ProjectModal } from './components/sections/ProjectModal';
import { FooterSection } from './components/sections/FooterSection';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { useLenisScroll } from './hooks/useLenisScroll';
import type { CaseStudy } from './data/roofingData';

const SECTION_IDS = [
  'hero',
  'craftsmanship',
  'visualizer',
  'weather-lab',
  'projects',
  'contact',
];

export default function App() {
  const profile = useDeviceProfile();
  const { scrollProgress, scrollTo, setLocked } = useLenisScroll(profile.reducedMotion);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<CaseStudy | null>(null);
  const [preselectedSystem, setPreselectedSystem] = useState<string | undefined>(undefined);

  // Track active section index for side telemetry readout
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = SECTION_IDS.indexOf(entry.target.id);
            if (idx !== -1) setActiveIndex(idx);
          }
        });
      },
      { threshold: 0.35 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Lock Lenis smooth scrolling when Case Study Modal is open
  useEffect(() => {
    setLocked(selectedProject !== null);
  }, [selectedProject, setLocked]);

  const handleRequestConsultation = (systemName: string) => {
    setSelectedProject(null);
    setPreselectedSystem(systemName);
    window.setTimeout(() => scrollTo('#contact'), 120);
  };

  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#F8FAFC] overflow-x-clip">
      <GrainOverlay />
      <MagneticCursor enabled={!profile.isTouch && !profile.isMobile} />
      <ScrollProgress
        progress={scrollProgress}
        activeIndex={activeIndex}
        total={SECTION_IDS.length}
      />

      <Navbar onNavigate={scrollTo} />

      <main>
        <HeroSection
          profile={profile}
          onScrollDown={() => scrollTo('#craftsmanship')}
        />
        <CraftsmanshipSection profile={profile} />
        <VisualizerSection profile={profile} />
        <WeatherLabSection profile={profile} />
        <ProjectsSection
          profile={profile}
          onSelectProject={setSelectedProject}
        />
      </main>

      <FooterSection
        profile={profile}
        preselectedSystem={preselectedSystem}
        onNavigate={scrollTo}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestConsultation={handleRequestConsultation}
      />
    </div>
  );
}
