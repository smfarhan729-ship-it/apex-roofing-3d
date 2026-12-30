interface ScrollProgressProps {
  progress: number;
  activeIndex: number;
  total: number;
}

export function ScrollProgress({ progress, activeIndex, total }: ScrollProgressProps) {
  const pct = Math.round(progress * 100);
  const idx = String(activeIndex + 1).padStart(2, '0');
  const tot = String(total).padStart(2, '0');

  return (
    <>
      {/* Top hairline amber progress track */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-[#F8FAFC]/[0.06] pointer-events-none"
      >
        <div
          className="h-full bg-[#F59E0B] origin-left transition-transform duration-75 will-change-transform"
          style={{ transform: `scaleX(${Math.max(0.005, progress)})` }}
        />
      </div>

      {/* Ultra-wide right-edge architectural section readout */}
      <div
        aria-hidden="true"
        className="hidden 2xl:flex fixed right-5 bottom-8 z-[60] flex-col items-end gap-2 pointer-events-none font-mono-tech text-[10px] tracking-[0.22em] text-[#94A3B8]/80"
      >
        <span className="text-[#F8FAFC]">
          {idx}
          <span className="text-[#64748B]"> / {tot}</span>
        </span>
        <div className="w-[1px] h-16 bg-[#F8FAFC]/15 relative overflow-hidden">
          <div
            className="absolute top-0 left-0 w-full bg-[#F59E0B] transition-all duration-150"
            style={{ height: `${Math.max(6, pct)}%` }}
          />
        </div>
        <span>{String(pct).padStart(3, '0')}%</span>
      </div>
    </>
  );
}
