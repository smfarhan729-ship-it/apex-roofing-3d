import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, RotateCcw } from 'lucide-react';
import { CRAFTSMANSHIP_SYSTEMS } from '../../data/roofingData';
import { getSwatchDataUrl } from '../../three/textures/proceduralMaps';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

gsap.registerPlugin(ScrollTrigger);

interface CraftsmanshipSectionProps {
  profile: DeviceProfile;
}

interface BodyState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  homeX: number;
  homeY: number;
  homeRot: number;
  phase: number;
}

export function CraftsmanshipSection({ profile }: CraftsmanshipSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeSystem, setActiveSystem] = useState(0);
  const [zeroG, setZeroG] = useState(false);
  const zeroGRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  // Synthesize crisp macro PBR swatch previews matching our WebGL procedural maps
  const swatches = useMemo(() => {
    if (typeof document === 'undefined') return {} as Record<string, string>;
    return {
      slate: getSwatchDataUrl('slate'),
      zinc: getSwatchDataUrl('zinc'),
      solar: getSwatchDataUrl('solar'),
      composite: getSwatchDataUrl('composite'),
    };
  }, []);

  // Desktop pinned GSAP ScrollTrigger highlighting all 4 systems cleanly
  useEffect(() => {
    if (profile.isMobile || profile.reducedMotion || zeroG) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=1600',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              CRAFTSMANSHIP_SYSTEMS.length - 1,
              Math.floor(self.progress * CRAFTSMANSHIP_SYSTEMS.length)
            );
            setActiveSystem(idx);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [profile.isMobile, profile.reducedMotion, zeroG]);

  // Zero-G Disassemble spring physics loop reacting to cursor/touch repulsion
  useEffect(() => {
    zeroGRef.current = zeroG;

    const bodies: BodyState[] = CRAFTSMANSHIP_SYSTEMS.map((sys, idx) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
      homeX: sys.zeroGOrigin.x * (profile.isMobile ? 0.42 : 1.05),
      homeY: sys.zeroGOrigin.y * (profile.isMobile ? 0.35 : 0.9),
      homeRot: sys.zeroGOrigin.rot * (profile.isMobile ? 0.6 : 1),
      phase: idx * 1.45,
    }));

    let rafId = 0;
    let t = 0;

    const onPointerMove = (e: PointerEvent) => {
      const container = gridRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active =
        e.clientX >= rect.left - 80 &&
        e.clientX <= rect.right + 80 &&
        e.clientY >= rect.top - 80 &&
        e.clientY <= rect.bottom + 80;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const step = () => {
      t += 0.018;
      const gridRect = gridRef.current?.getBoundingClientRect();

      let stillMoving = false;
      for (let i = 0; i < bodies.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const b = bodies[i];

        const targetX = zeroGRef.current
          ? b.homeX + Math.sin(t + b.phase) * 18
          : 0;
        const targetY = zeroGRef.current
          ? b.homeY + Math.cos(t * 0.85 + b.phase) * 14
          : 0;
        const targetRot = zeroGRef.current
          ? b.homeRot + Math.sin(t * 0.7 + b.phase) * 3.2
          : 0;

        // Spring pull toward target
        const k = zeroGRef.current ? 0.045 : 0.14;
        const damping = zeroGRef.current ? 0.86 : 0.74;

        b.vx += (targetX - b.x) * k;
        b.vy += (targetY - b.y) * k;
        b.vrot += (targetRot - b.rot) * (zeroGRef.current ? 0.05 : 0.16);

        // Cursor/touch repulsion field in Zero-G mode
        if (zeroGRef.current && pointerRef.current.active && gridRect) {
          const cardRect = el.getBoundingClientRect();
          const cx = cardRect.left - gridRect.left + cardRect.width / 2;
          const cy = cardRect.top - gridRect.top + cardRect.height / 2;
          const dx = cx - pointerRef.current.x;
          const dy = cy - pointerRef.current.y;
          const dist = Math.hypot(dx, dy);
          const radius = profile.isMobile ? 160 : 280;
          if (dist < radius && dist > 1) {
            const force = ((radius - dist) / radius) * 4.8;
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force;
            b.vrot += (dx / dist) * 0.35;
          }
        }

        b.vx *= damping;
        b.vy *= damping;
        b.vrot *= damping;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;

        el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.rot.toFixed(2)}deg)`;

        if (
          zeroGRef.current ||
          Math.abs(b.x) > 0.25 ||
          Math.abs(b.y) > 0.25 ||
          Math.abs(b.rot) > 0.08
        ) {
          stillMoving = true;
        }
      }

      if (stillMoving || zeroGRef.current) {
        rafId = requestAnimationFrame(step);
      } else {
        // Snap razor clean
        for (let i = 0; i < bodies.length; i++) {
          const el = cardRefs.current[i];
          if (el) el.style.transform = '';
        }
      }
    };

    if (zeroG) {
      rafId = requestAnimationFrame(step);
    } else {
      // Clear cleanly if returning from zeroG
      cardRefs.current.forEach((el) => {
        if (!el) return;
        gsap.to(el, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: profile.reducedMotion ? 0.15 : 0.72,
          ease: 'expo.out',
          clearProps: 'transform',
        });
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [zeroG, profile.isMobile, profile.reducedMotion]);

  const currentSys = CRAFTSMANSHIP_SYSTEMS[activeSystem];

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="relative w-full scroll-mt-[72px] min-h-[100svh] bg-[#09090B] border-t border-[#F8FAFC]/[0.08] py-20 lg:py-24 flex flex-col justify-center overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div>
            <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
              02 // The Craftsmanship
            </div>
            <h2 className="mt-3 font-display font-bold uppercase tracking-[-0.035em] leading-[0.95] text-[#F8FAFC] text-[clamp(2.1rem,5vw,4.3rem)]">
              Four Signature
              <br />
              Envelope Systems
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Active System Readout Indicator */}
            <div className="hidden lg:flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8] pr-4 border-r border-[#F8FAFC]/12">
              <span className="text-[#F59E0B]">{currentSys.index} / 04</span>
              <span className="w-20 h-[1px] bg-[#F8FAFC]/15 relative overflow-hidden">
                <span
                  className="absolute inset-y-0 left-0 bg-[#F59E0B] transition-all duration-300"
                  style={{ width: `${((activeSystem + 1) / 4) * 100}%` }}
                />
              </span>
              <span>{currentSys.code}</span>
            </div>

            {/* Interactive Zero-G Disassemble Toggle */}
            <button
              id="btn-zero-g"
              type="button"
              onClick={() => setZeroG((v) => !v)}
              aria-pressed={zeroG}
              data-cursor={zeroG ? 'SNAP BACK' : 'ZERO-G'}
              className={`inline-flex items-center gap-2.5 px-5 py-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] border transition-all duration-300 ${
                zeroG
                  ? 'bg-[#F59E0B] text-[#09090B] border-[#F59E0B] font-medium'
                  : 'bg-[#141418] text-[#F8FAFC] border-[#F8FAFC]/20 hover:border-[#F59E0B] hover:text-[#F59E0B]'
              }`}
            >
              {zeroG ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Snap Alignment
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Zero-G Disassemble
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Signature System Cards */}
        <div
          ref={gridRef}
          className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6"
        >
          {CRAFTSMANSHIP_SYSTEMS.map((sys, idx) => {
            const isActive = idx === activeSystem;
            return (
              <div
                key={sys.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseEnter={() => !zeroG && setActiveSystem(idx)}
                onClick={() => setActiveSystem(idx)}
                data-cursor={zeroG ? 'REPEL' : 'INSPECT'}
                className={`group relative flex flex-col bg-[#141418] border transition-colors duration-300 will-change-transform select-none ${
                  isActive || zeroG
                    ? 'border-[#F59E0B]/70'
                    : 'border-[#F8FAFC]/[0.09] hover:border-[#F8FAFC]/25'
                }`}
              >
                {/* Macro Procedural Material Visual Swatch */}
                <div className="relative h-44 w-full overflow-hidden bg-[#0D0D10] border-b border-[#F8FAFC]/[0.08]">
                  {swatches[sys.swatchType] && (
                    <img
                      src={swatches[sys.swatchType]}
                      alt={`${sys.title} procedural surface finish`}
                      className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                      draggable={false}
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#141418] via-transparent to-[#09090B]/40"
                  />
                  <div className="absolute top-3 left-3 font-mono-tech text-[10px] tracking-[0.2em] text-[#F8FAFC] bg-[#09090B]/75 backdrop-blur-sm px-2 py-1 border border-[#F8FAFC]/12">
                    {sys.index}
                  </div>
                  <div className="absolute top-3 right-3 font-mono-tech text-[10px] tracking-[0.18em] text-[#F59E0B] bg-[#09090B]/75 backdrop-blur-sm px-2 py-1">
                    {sys.code}
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#64748B]">
                    {sys.subtitle}
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#F8FAFC] leading-snug">
                    {sys.title}
                  </h3>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#94A3B8]">
                    {sys.description}
                  </p>

                  {/* Layer Stack Micro-Diagram */}
                  <div className="mt-5 pt-4 border-t border-[#F8FAFC]/[0.08]">
                    <div className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B] mb-2">
                      Assembly Strata
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {sys.layerStack.map((layer, lIdx) => (
                        <div
                          key={layer}
                          className="font-mono-tech text-[9px] text-[#CBD5E1] bg-[#09090B]/60 px-2 py-1 border border-[#F8FAFC]/[0.06] truncate"
                        >
                          <span className="text-[#F59E0B] mr-1">{lIdx + 1}.</span>
                          {layer}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Specs Footer */}
                  <div className="mt-auto pt-4 flex items-center justify-between font-mono-tech text-[10px] text-[#94A3B8]">
                    <span>{sys.windRating}</span>
                    <span className="text-[#F8FAFC]">{sys.lifespan}</span>
                    <span>{sys.mass}</span>
                  </div>
                </div>

                {/* Precision amber progress bar along active bottom edge */}
                <div
                  className={`h-[2px] w-full bg-[#F59E0B] transition-transform duration-500 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Interactive Hint Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
          <span>
            {zeroG
              ? 'Zero-G field active — sweep cursor or touch across the cards to apply radial repulsion.'
              : 'Scroll through desktop pin sequence or select any system to inspect assembly strata.'}
          </span>
          <span className="text-[#94A3B8]">
            Active Finish: <span className="text-[#F8FAFC]">{currentSys.finish}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
