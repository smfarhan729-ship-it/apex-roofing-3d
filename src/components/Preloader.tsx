import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PreloaderPrism } from '../three/scene/PreloaderPrism';

interface PreloaderProps {
  onEnter: () => void;
}

export function Preloader({ onEnter }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  // Fast deterministic ramp so the preloader feels crisp and never stalls
  useEffect(() => {
    let val = 0;
    const timer = window.setInterval(() => {
      val += val < 65 ? 14 : val < 92 ? 9 : 6;
      if (val >= 100) {
        val = 100;
        setProgress(100);
        setReady(true);
        window.clearInterval(timer);
      } else {
        setProgress(val);
      }
    }, 45);
    return () => window.clearInterval(timer);
  }, []);

  const handleEnter = () => {
    if (!ready || exiting) return;
    setExiting(true);
    onEnter();
  };

  return (
    <div
      id="preloader-overlay"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050507] transition-opacity duration-700 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center px-6">
        <div className="font-mono-tech text-[10px] uppercase tracking-[0.28em] text-[#94A3B8] mb-2">
          APEX // Architectural Roofing Engineering
        </div>

        <PreloaderPrism />

        <div className="mt-2 font-mono-tech text-3xl sm:text-4xl font-medium tracking-[0.14em] text-[#F8FAFC]">
          {String(progress).padStart(2, '0')}
          <span className="text-[#F59E0B]">%</span>
        </div>

        <div className="mt-4 w-56 h-[1px] bg-[#F8FAFC]/15 relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-[#F59E0B] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-8 h-14 flex items-center justify-center">
          {ready ? (
            <button
              id="btn-enter-experience"
              type="button"
              onClick={handleEnter}
              className="group inline-flex items-center gap-3 border border-[#F59E0B] bg-[#F59E0B]/12 px-7 py-3.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.22em] text-[#F8FAFC] hover:bg-[#F59E0B] hover:text-[#050507] transition-all duration-300 hud-amber-glow cursor-pointer"
            >
              Enter Experience
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          ) : (
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#64748B] animate-pulse-subtle">
              Compiling GLSL Shaders &amp; PBR Strata
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
