import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface PreloaderProps {
  onEnter: () => void;
}

export function Preloader({ onEnter }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let v = 0;
    const id = window.setInterval(() => {
      v += v < 60 ? 15 : v < 90 ? 10 : 5;
      if (v >= 100) {
        setProgress(100);
        setReady(true);
        window.clearInterval(id);
      } else {
        setProgress(v);
      }
    }, 40);
    return () => window.clearInterval(id);
  }, []);

  const handleEnter = () => {
    if (!ready || exiting) return;
    setExiting(true);
    onEnter();
  };

  return (
    <div
      id="preloader-overlay"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#141414] text-[#FAF9F6] transition-opacity duration-700 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center px-6 max-w-md w-full">
        {/* Refined Architectural Gable Monogram */}
        <svg width="42" height="42" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="mb-6">
          <path d="M4 22L18 9L32 22H27.8L18 13.1L8.2 22H4Z" fill="#FAF9F6" />
          <rect x="11" y="24.5" width="14" height="1.8" fill="#C89B3C" />
        </svg>

        <div className="font-ui text-[10px] uppercase tracking-[0.34em] text-[#C89B3C]">
          Apex Roofing
        </div>
        <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-[#FAF9F6]">
          Preparing Your Estate
        </h2>

        {/* Crisp hairline bronze progress bar */}
        <div className="mt-8 w-56 h-[1px] bg-[#FAF9F6]/20 relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-[#C89B3C] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 font-ui text-xs tracking-[0.2em] text-[#FAF9F6]/70">
          {progress}%
        </div>

        <div className="mt-8 h-12 flex items-center justify-center">
          {ready ? (
            <button
              id="btn-enter-estate"
              type="button"
              onClick={handleEnter}
              className="group inline-flex items-center gap-3 border border-[#C89B3C] bg-[#C89B3C] px-7 py-3 font-ui text-[11px] font-semibold uppercase tracking-[0.2em] text-[#141414] hover:bg-[#D8AD50] transition-colors cursor-pointer"
            >
              Explore Estate
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          ) : (
            <span className="font-ui text-[11px] tracking-[0.14em] text-[#FAF9F6]/50">
              Loading daylight &amp; materials
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
