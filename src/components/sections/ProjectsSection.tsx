import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, TESTIMONIALS, type CaseStudy } from '../../data/roofingData';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface ProjectsSectionProps {
  profile: DeviceProfile;
  onSelectProject: (project: CaseStudy) => void;
}

function TiltProjectCard({
  project,
  isTouch,
  reducedMotion,
  onSelect,
}: {
  project: CaseStudy;
  isTouch: boolean;
  reducedMotion: boolean;
  onSelect: (p: CaseStudy) => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isTouch || reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 9;
    const rotX = -(py - 0.5) * 7;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    }
    setGlare((g) => ({ ...g, active: false }));
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(project)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      data-cursor="VIEW CASE"
      className={`group relative overflow-hidden bg-[#141418] border border-[#F8FAFC]/[0.09] hover:border-[#F59E0B]/55 text-left transition-[transform,border-color] duration-300 ease-out will-change-transform flex flex-col ${project.layoutClass}`}
    >
      <div className={`relative w-full overflow-hidden ${project.aspectClass}`}>
        <img
          src={project.image}
          alt={`${project.title} — ${project.system} in ${project.country}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/30 to-transparent"
        />

        {/* Specular Hover Glare */}
        {!isTouch && !reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: glare.active ? 1 : 0,
              background: `radial-gradient(480px circle at ${glare.x}% ${glare.y}%, rgba(248, 250, 252, 0.16), transparent 55%)`,
            }}
          />
        )}

        {/* Top index & year */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em]">
          <span className="bg-[#09090B]/75 backdrop-blur-sm border border-[#F8FAFC]/12 px-2.5 py-1 text-[#F8FAFC]">
            {project.index} / {project.country}
          </span>
          <span className="bg-[#09090B]/75 backdrop-blur-sm px-2.5 py-1 text-[#F59E0B]">
            {project.year}
          </span>
        </div>

        {/* Bottom Caption Overlay */}
        <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#CBD5E1]">
              {project.system}
            </div>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
              {project.title}
            </h3>
            <p className="mt-1 font-mono-tech text-[10px] text-[#94A3B8]">
              {project.location} · {project.area}
            </p>
          </div>
          <span className="shrink-0 flex items-center justify-center w-10 h-10 border border-[#F8FAFC]/25 bg-[#09090B]/60 text-[#F8FAFC] group-hover:bg-[#F59E0B] group-hover:border-[#F59E0B] group-hover:text-[#09090B] transition-colors">
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} />
          </span>
        </div>
      </div>
    </button>
  );
}

export function ProjectsSection({ profile, onSelectProject }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="relative w-full scroll-mt-[72px] bg-[#09090B] border-t border-[#F8FAFC]/[0.08] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
              05 // Global Commissions
            </div>
            <h2 className="mt-3 font-display font-bold uppercase tracking-[-0.035em] leading-[0.95] text-[#F8FAFC] text-[clamp(2.1rem,5vw,4.2rem)]">
              Built Across Extreme
              <br />
              Horizons
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-[#94A3B8]">
            Six landmark residential commissions engineered for alpine snow loads, Pacific marine salt, typhoons, and Arctic twilight. Select any plate to inspect the full structural dossier.
          </p>
        </div>

        {/* Editorial Bento/Masonry Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {CASE_STUDIES.map((project) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              isTouch={profile.isTouch}
              reducedMotion={profile.reducedMotion}
              onSelect={onSelectProject}
            />
          ))}
        </div>

        {/* Architect Testimonials Strip */}
        <div className="mt-20 pt-14 border-t border-[#F8FAFC]/[0.08]">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#64748B] mb-8">
            Architect Endorsements
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col justify-between border-l border-[#F59E0B]/45 pl-5"
              >
                <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#E2E8F0]">
                  “{item.quote}”
                </p>
                <footer className="mt-5">
                  <div className="font-display text-sm font-semibold text-[#F8FAFC]">
                    {item.author}
                  </div>
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#94A3B8] mt-0.5">
                    {item.role}
                  </div>
                  <div className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#F59E0B] mt-1">
                    Project: {item.project}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
