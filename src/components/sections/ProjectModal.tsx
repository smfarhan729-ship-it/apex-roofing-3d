import { useEffect } from 'react';
import { X, MapPin, Ruler, Wind, Compass } from 'lucide-react';
import type { CaseStudy } from '../../data/roofingData';

interface ProjectModalProps {
  project: CaseStudy | null;
  onClose: () => void;
  onRequestConsultation: (systemName: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onRequestConsultation,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-[#09090B]/85 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90svh] overflow-y-auto bg-[#141418] border border-[#F8FAFC]/15 shadow-2xl"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study modal"
          className="absolute top-4 right-4 z-20 flex items-center justify-center w-10 h-10 bg-[#09090B]/85 border border-[#F8FAFC]/20 text-[#F8FAFC] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Hero Image */}
        <div className="relative h-64 sm:h-80 lg:h-[380px] w-full overflow-hidden border-b border-[#F8FAFC]/10">
          <img
            src={project.image}
            alt={project.title}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141418] via-[#141418]/25 to-transparent"
          />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]">
              Case Dossier {project.index} · {project.year}
            </div>
            <h2
              id="case-study-modal-title"
              className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC]"
            >
              {project.title}
            </h2>
            <p className="mt-1 font-mono-tech text-[11px] text-[#CBD5E1]">
              {project.architect} — {project.location}, {project.country}
            </p>
          </div>
        </div>

        {/* Spec Ledger */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#F8FAFC]/10 border-b border-[#F8FAFC]/10 bg-[#0F0F13]">
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#64748B]">
              <MapPin className="w-3 h-3 text-[#F59E0B]" /> Site
            </div>
            <div className="mt-1 font-mono-tech text-xs text-[#F8FAFC]">{project.country}</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#64748B]">
              <Ruler className="w-3 h-3 text-[#F59E0B]" /> Roof Area
            </div>
            <div className="mt-1 font-mono-tech text-xs text-[#F8FAFC]">{project.area}</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#64748B]">
              <Compass className="w-3 h-3 text-[#F59E0B]" /> Pitch Geometry
            </div>
            <div className="mt-1 font-mono-tech text-xs text-[#F8FAFC]">{project.pitch}</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#64748B]">
              <Wind className="w-3 h-3 text-[#F59E0B]" /> Wind Cert.
            </div>
            <div className="mt-1 font-mono-tech text-xs text-[#F8FAFC]">{project.windSpec}</div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 lg:p-10 space-y-8">
          <p className="text-base sm:text-lg font-light leading-relaxed text-[#E2E8F0]">
            {project.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#F8FAFC]/10">
            <div>
              <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2">
                Environmental Challenge
              </h3>
              <p className="text-[14px] leading-relaxed text-[#94A3B8]">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2">
                Engineered Solution
              </h3>
              <p className="text-[14px] leading-relaxed text-[#94A3B8]">{project.solution}</p>
            </div>
          </div>

          <blockquote className="border-l-2 border-[#F59E0B] pl-5 py-1 bg-[#09090B]/40">
            <p className="text-[15px] italic text-[#F8FAFC]">“{project.quote}”</p>
            <footer className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">
              {project.quoteAuthor} — {project.quoteRole}
            </footer>
          </blockquote>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#F8FAFC]/10">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#94A3B8]">
              Specified Envelope: <span className="text-[#F8FAFC]">{project.system}</span>
            </div>
            <button
              type="button"
              onClick={() => onRequestConsultation(project.system)}
              className="inline-flex items-center gap-2 bg-[#F59E0B] px-6 py-3 font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-[#09090B] hover:bg-[#FBBF24] transition-colors"
            >
              Specify Similar System
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
