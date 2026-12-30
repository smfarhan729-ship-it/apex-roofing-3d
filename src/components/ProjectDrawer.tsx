import { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import type { OrbitProject } from '../data/apexData';

interface ProjectDrawerProps {
  project: OrbitProject | null;
  onClose: () => void;
  onJumpToFinale: () => void;
}

export function ProjectDrawer({ project, onClose, onJumpToFinale }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <aside
      aria-label="Case study drawer"
      className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md hud-glass border-l border-[#F8FAFC]/15 transition-transform duration-500 ease-out overflow-y-auto ${
        project ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
      }`}
    >
      {project && (
        <div className="flex flex-col min-h-full">
          <div className="relative h-56 shrink-0 overflow-hidden border-b border-[#F8FAFC]/12">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/25 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study drawer"
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-[#050507]/80 border border-[#F8FAFC]/20 text-[#F8FAFC] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-4 left-5 right-5">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B]">
                Commission {project.index} · {project.year}
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F8FAFC] mt-0.5">
                {project.title}
              </h3>
            </div>
          </div>

          <div className="p-6 space-y-5 flex-1">
            <div className="grid grid-cols-3 gap-2 font-mono-tech text-[10px]">
              <div className="bg-[#050507]/60 border border-[#F8FAFC]/10 p-2.5">
                <div className="text-[#64748B] text-[8.5px]">AREA</div>
                <div className="text-[#F8FAFC] mt-0.5">{project.area}</div>
              </div>
              <div className="bg-[#050507]/60 border border-[#F8FAFC]/10 p-2.5">
                <div className="text-[#64748B] text-[8.5px]">WIND</div>
                <div className="text-[#F8FAFC] mt-0.5">{project.wind}</div>
              </div>
              <div className="bg-[#050507]/60 border border-[#F8FAFC]/10 p-2.5">
                <div className="text-[#64748B] text-[8.5px]">PITCH</div>
                <div className="text-[#F8FAFC] mt-0.5 truncate">{project.pitch}</div>
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.18em] text-[#F59E0B] mb-1">
                {project.system}
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#E2E8F0]">
                {project.summary}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#F8FAFC]/10 text-[12.5px] text-[#94A3B8]">
              <p>
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#F8FAFC] block mb-0.5">
                  Challenge
                </span>
                {project.challenge}
              </p>
              <p>
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#F8FAFC] block mb-0.5">
                  Solution
                </span>
                {project.solution}
              </p>
            </div>

            <blockquote className="border-l-2 border-[#F59E0B] pl-4 text-[13px] italic text-[#F8FAFC]">
              “{project.quote}”
              <footer className="mt-1 not-italic font-mono-tech text-[9.5px] text-[#94A3B8]">
                — {project.quoteAuthor}
              </footer>
            </blockquote>
          </div>

          <div className="p-5 border-t border-[#F8FAFC]/10 flex items-center gap-3">
            <button
              type="button"
              onClick={onJumpToFinale}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#F59E0B] px-4 py-3 font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#050507] hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              Commission Similar
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-[#F8FAFC]/20 px-4 py-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F8FAFC] hover:border-[#F59E0B] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
