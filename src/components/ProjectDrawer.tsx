import { useEffect } from 'react';
import { X, ArrowUpRight, Check } from 'lucide-react';
import type { EstateCaseStudy } from '../data/apexData';

interface ProjectDrawerProps {
  project: EstateCaseStudy | null;
  onClose: () => void;
  onJumpToConsultation: () => void;
}

export function ProjectDrawer({
  project,
  onClose,
  onJumpToConsultation,
}: ProjectDrawerProps) {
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
      aria-label="Estate case study details"
      className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md glass-light text-[#141414] transition-transform duration-500 ease-out overflow-y-auto ${
        project ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
      }`}
    >
      {project && (
        <div className="flex flex-col min-h-full">
          <div className="relative h-56 shrink-0 overflow-hidden bg-[#141414]">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/80 via-transparent to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project drawer"
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-[#FAF9F6]/90 text-[#141414] hover:bg-[#C89B3C] hover:text-[#FAF9F6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-4 left-5 right-5 text-[#FAF9F6]">
              <div className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#E6C575]">
                {project.location} · {project.year}
              </div>
              <h3 className="font-editorial text-2xl font-medium mt-0.5">{project.title}</h3>
            </div>
          </div>

          <div className="p-6 space-y-5 flex-1">
            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-[#141414]/10 font-ui text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#5F5A52]">Material</div>
                <div className="font-semibold mt-0.5">{project.material}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#5F5A52]">Wind Rating</div>
                <div className="font-semibold mt-0.5">{project.windRating}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#5F5A52]">Warranty</div>
                <div className="font-semibold mt-0.5">{project.warranty}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#5F5A52]">Roof Area</div>
                <div className="font-semibold mt-0.5">{project.area}</div>
              </div>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#33312E]">{project.summary}</p>

            <div>
              <div className="font-ui text-[10px] uppercase tracking-[0.18em] text-[#A67E2B] mb-2">
                Craftsmanship Highlights
              </div>
              <ul className="space-y-1.5">
                {project.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[13px] text-[#33312E]">
                    <Check className="w-3.5 h-3.5 text-[#C89B3C] shrink-0 mt-0.5" strokeWidth={2.2} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <blockquote className="border-l-2 border-[#C89B3C] pl-4 py-1 italic font-editorial text-[15px] text-[#141414]">
              “{project.quote}”
              <footer className="mt-1 not-italic font-ui text-[11px] text-[#5F5A52]">
                — {project.quoteAuthor}
              </footer>
            </blockquote>
          </div>

          <div className="p-5 border-t border-[#141414]/10 flex items-center gap-3">
            <button
              type="button"
              onClick={onJumpToConsultation}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#141414] px-4 py-3 font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#C89B3C] hover:text-[#141414] transition-colors cursor-pointer"
            >
              Request Estimate
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-[#141414]/20 px-4 py-3 font-ui text-[11px] uppercase tracking-[0.14em] text-[#141414] hover:border-[#141414] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
