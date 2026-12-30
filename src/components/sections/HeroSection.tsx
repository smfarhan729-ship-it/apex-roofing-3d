import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Layers, ChevronDown } from 'lucide-react';
import { HeroRoofScene } from '../../three/scenes/HeroRoofScene';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';
import { HERO_LAYERS } from '../../data/roofingData';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface HeroSectionProps {
  profile: DeviceProfile;
  onScrollDown: () => void;
}

export function HeroSection({ profile, onScrollDown }: HeroSectionProps) {
  const [exploded, setExploded] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const parallaxRef = usePointerParallax(!profile.reducedMotion);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (profile.reducedMotion) {
        gsap.set('.hero-reveal', { y: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        '.hero-line-inner',
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.1,
          ease: 'power4.out',
          delay: 0.15,
        }
      );

      gsap.fromTo(
        '.hero-fade',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.65,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [profile.reducedMotion]);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative min-h-[100svh] w-full overflow-x-clip bg-[#09090B] flex flex-col justify-between pt-[72px]"
    >
      {/* Full-viewport Procedural 3D Roof Assembly */}
      <WebGLErrorBoundary label="Hero Architectural Roof Assembly">
        <HeroRoofScene
          exploded={exploded}
          dpr={profile.dpr}
          reducedMotion={profile.reducedMotion}
          isMobile={profile.isMobile}
          parallaxRef={parallaxRef}
        />
      </WebGLErrorBoundary>

      {/* Subtle vignette gradients for razor-sharp typographic legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/92 via-[#09090B]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/20 to-[#09090B]/55"
      />

      {/* Top Engineering Telemetry Line */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-6 sm:pt-12 flex items-start justify-between">
        <div className="hero-fade hero-reveal font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#94A3B8]">
          <span className="text-[#F59E0B] mr-2">//</span>
          Architectural Roofing Engineering
        </div>
        <div className="hero-fade hero-reveal hidden sm:flex flex-col items-end font-mono-tech text-[10px] tracking-[0.2em] text-[#64748B]">
          <span>47.3769° N — 8.5417° E</span>
          <span className="mt-1 text-[#94A3B8]">ENVELOPE TOL. ±0.4 MM</span>
        </div>
      </div>

      {/* Main Kinetic Display Headline & Controls */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 my-auto py-8 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="max-w-3xl min-w-0 w-full">
          <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.94] text-[#F8FAFC] text-[clamp(1.78rem,6.9vw,6.2rem)]">
            <span className="block overflow-hidden">
              <span className="hero-line-inner hero-reveal block">The Apex</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line-inner hero-reveal block">Of Roofing</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line-inner hero-reveal block text-[#F59E0B]">
                Engineering
              </span>
            </span>
          </h1>

          <p className="hero-fade hero-reveal mt-6 sm:mt-8 max-w-lg text-[15px] sm:text-base font-light leading-relaxed text-[#94A3B8]">
            Precision-engineered architectural roof envelopes built for alpine snowpack, coastal gale shear, and century-scale permanence. Zero exposed fasteners. Pure structural form.
          </p>

          <div className="hero-fade hero-reveal mt-8 flex flex-wrap items-center gap-4">
            <button
              id="btn-explode-layers"
              type="button"
              onClick={() => setExploded((v) => !v)}
              data-cursor={exploded ? 'SEAL' : 'EXPLODE'}
              aria-pressed={exploded}
              className={`group inline-flex items-center gap-3 px-6 py-3.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] transition-all duration-300 border ${
                exploded
                  ? 'bg-[#F59E0B] text-[#09090B] border-[#F59E0B] font-medium'
                  : 'bg-[#141418]/85 text-[#F8FAFC] border-[#F8FAFC]/25 hover:border-[#F59E0B] hover:text-[#F59E0B] backdrop-blur-sm'
              }`}
            >
              <Layers className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" strokeWidth={1.5} />
              {exploded ? 'Reassemble Layers' : 'Explode Layers'}
            </button>

            <button
              type="button"
              onClick={onScrollDown}
              data-cursor="SYSTEMS"
              className="inline-flex items-center gap-2 px-4 py-3.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
            >
              Explore Systems
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Exploded Assembly Callout Ledger */}
        <div
          className={`transition-all duration-500 max-w-xs w-full lg:w-[300px] border border-[#F8FAFC]/12 bg-[#141418]/82 backdrop-blur-md p-4 corner-tick ${
            exploded
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-4 pointer-events-none hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#F8FAFC]/10 pb-2.5 mb-3">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B]">
              Section Cutaway — 5 Strata
            </span>
            <span className="font-mono-tech text-[10px] text-[#64748B]">414.4 MM</span>
          </div>
          <ul className="space-y-2.5">
            {HERO_LAYERS.map((layer) => (
              <li key={layer.id} className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono-tech text-[10px] text-[#F8FAFC] flex items-center gap-2">
                    <span className="text-[#F59E0B]">{layer.index}</span>
                    <span>{layer.name}</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug mt-0.5">{layer.spec}</p>
                </div>
                <span className="font-mono-tech text-[10px] text-[#64748B] shrink-0">
                  {layer.thickness}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Telemetry Strip & Scroll Cue */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-7 flex items-end justify-between gap-6">
        <div className="hero-fade hero-reveal hidden sm:flex items-center gap-8 font-mono-tech text-[10px] uppercase tracking-[0.18em]">
          <div>
            <div className="text-[#64748B]">Wind Certified</div>
            <div className="text-[#F8FAFC] mt-0.5">295 km/h</div>
          </div>
          <div className="w-[1px] h-6 bg-[#F8FAFC]/12" />
          <div>
            <div className="text-[#64748B]">Service Life</div>
            <div className="text-[#F8FAFC] mt-0.5">120+ Years</div>
          </div>
          <div className="w-[1px] h-6 bg-[#F8FAFC]/12" />
          <div>
            <div className="text-[#64748B]">Fire Rating</div>
            <div className="text-[#F8FAFC] mt-0.5">Class A / A1</div>
          </div>
        </div>

        {/* Scroll Cue */}
        <button
          type="button"
          onClick={onScrollDown}
          aria-label="Scroll to craftsmanship showcase"
          className="hero-fade hero-reveal mx-auto sm:mx-0 flex flex-col items-center gap-2 group"
        >
          <span className="font-mono-tech text-[9px] uppercase tracking-[0.26em] text-[#94A3B8] group-hover:text-[#F59E0B] transition-colors">
            Scroll
          </span>
          <div className="w-[1px] h-10 bg-[#F8FAFC]/15 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-5 bg-[#F59E0B] animate-scroll-cue" />
          </div>
        </button>
      </div>
    </section>
  );
}
