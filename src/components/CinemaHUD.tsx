import { Volume2, VolumeX } from 'lucide-react';
import { ACTS, ORBIT_PROJECTS, STRATA_LAYERS, type OrbitProject } from '../data/apexData';

interface CinemaHUDProps {
  progress: number;
  actIndex: number;
  sfxEnabled: boolean;
  entered: boolean;
  onToggleSfx: () => void;
  onJumpToAct: (targetProgress: number) => void;
  onSelectProject: (project: OrbitProject) => void;
  selectedProjectId: string | null;
}

export function CinemaHUD({
  progress,
  actIndex,
  sfxEnabled,
  entered,
  onToggleSfx,
  onJumpToAct,
  onSelectProject,
  selectedProjectId,
}: CinemaHUDProps) {
  const act = ACTS[actIndex] || ACTS[0];
  const localT = Math.max(0, Math.min(1, (progress - act.range[0]) / (act.range[1] - act.range[0] || 0.1)));
  const altitude = Math.round(act.altitudeStart + (act.altitudeEnd - act.altitudeStart) * localT);
  const pct = Math.round(progress * 100);

  // Act 1 kinetic split typography offset (0 -> splits wide open as camera flies through!)
  const splitFactor = Math.max(0, Math.min(1, progress / 0.15));
  const splitPx = splitFactor * 260;
  const act1Opacity = progress < 0.17 ? Math.max(0, 1 - Math.max(0, (progress - 0.1) / 0.07)) : 0;

  // Act 2 floating strata callouts
  const act2Visible = entered && progress >= 0.17 && progress <= 0.34;
  // Act 5 quick-select commission chips
  const act5Visible = entered && progress >= 0.7 && progress <= 0.88 && !selectedProjectId;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Subtle cinema radial vignette */}
      <div aria-hidden="true" className="absolute inset-0 cinema-vignette opacity-60" />

      {/* Top HUD Bar */}
      <header className="absolute top-0 inset-x-0 flex items-center justify-between px-5 sm:px-8 pt-5 sm:pt-7">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onJumpToAct(0)}
          className="pointer-events-auto flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M16 4L29 25H23.6L16 12.6L8.4 25H3L16 4Z" fill="#F8FAFC" />
            <rect x="13" y="21.5" width="6" height="3.5" fill="#F59E0B" />
          </svg>
          <div className="leading-none">
            <span className="font-display text-sm font-bold tracking-[0.16em] text-[#F8FAFC] block">
              APEX
            </span>
            <span className="font-mono-tech text-[8.5px] tracking-[0.24em] text-[#94A3B8]">
              {act.code} · {act.title}
            </span>
          </div>
        </button>

        {/* Top-Right Telemetry + Persistent SFX Toggle */}
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden md:flex items-center gap-4 font-mono-tech text-[10px] tracking-[0.18em] text-[#94A3B8]">
            <span>
              ALT: <span className="text-[#F8FAFC]">{String(altitude).padStart(3, '0')}M</span>
            </span>
            <span>
              SCROLL: <span className="text-[#F59E0B]">{String(pct).padStart(2, '0')}%</span>
            </span>
          </div>

          <button
            id="btn-sfx-toggle"
            type="button"
            onClick={onToggleSfx}
            aria-pressed={sfxEnabled}
            className="pointer-events-auto inline-flex items-center gap-2 hud-glass px-3 py-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#F8FAFC] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
          >
            {sfxEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#F59E0B]" strokeWidth={1.6} />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.6} />
            )}
            <span>SFX: {sfxEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </header>

      {/* ACT 1: Kinetic Split Typography ("BEYOND SHELTER / APEX ENGINEERING") */}
      {entered && act1Opacity > 0.01 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center transition-opacity duration-150"
          style={{ opacity: act1Opacity }}
        >
          <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#F59E0B] mb-4">
            // Architectural Roofing Engineering
          </div>
          <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.92] text-[#F8FAFC] text-[clamp(2rem,7.2vw,6.4rem)] overflow-x-clip">
            <span
              className="block will-change-transform"
              style={{ transform: `translate3d(${-splitPx}px, 0, 0)` }}
            >
              Beyond Shelter
            </span>
            <span
              className="block text-[#F59E0B] will-change-transform mt-1"
              style={{ transform: `translate3d(${splitPx}px, 0, 0)` }}
            >
              Apex Engineering
            </span>
          </h1>
          <div className="mt-8 font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#CBD5E1] animate-pulse-subtle">
            Scroll to descend ↓
          </div>
        </div>
      )}

      {/* ACT 2: Floating 5-Strata Engineering Telemetry Callouts */}
      <div
        className={`hidden md:flex flex-col gap-2.5 absolute left-8 top-1/2 -translate-y-1/2 max-w-[260px] transition-all duration-500 ${
          act2Visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-5'
        }`}
      >
        <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.22em] text-[#F59E0B] pb-1.5 border-b border-[#F59E0B]/40">
          X-Ray Scan // 5 Strata
        </div>
        {STRATA_LAYERS.map((layer) => (
          <div key={layer.code} className="hud-glass px-3 py-2">
            <div className="flex items-center justify-between font-mono-tech text-[9.5px]">
              <span className="text-[#F59E0B]">{layer.code}</span>
              <span className="text-[#94A3B8]">{layer.spec}</span>
            </div>
            <div className="text-[11.5px] font-medium text-[#F8FAFC] mt-0.5">{layer.label}</div>
          </div>
        ))}
      </div>

      {/* ACT 2 Mobile compact caption */}
      <div
        className={`md:hidden absolute bottom-16 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] transition-all duration-500 ${
          act2Visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="hud-glass p-3.5 text-center">
          <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.22em] text-[#F59E0B]">
            Act 02 // Laser X-Ray Explosion
          </div>
          <p className="text-[11.5px] text-[#CBD5E1] mt-1">
            5 suspended strata: Titanium Shell · Thermal Core · Hydro Membrane · Carbon Battens · Timber Truss
          </p>
        </div>
      </div>

      {/* ACT 5: Floating Orbital Commissions Selector Strip */}
      <div
        className={`fixed bottom-16 sm:bottom-12 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl transition-all duration-500 ${
          act5Visible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-5 pointer-events-none'
        }`}
      >
        <div className="hud-glass p-3.5 sm:p-4">
          <div className="flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.2em] mb-2.5">
            <span className="text-[#F59E0B]">Act 05 // Zero-G Architectural Orbit</span>
            <span className="text-[#94A3B8] hidden sm:inline">Click any sculpture or dossier</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ORBIT_PROJECTS.map((proj) => (
              <button
                key={proj.id}
                id={`orbit-${proj.id}`}
                type="button"
                onClick={() => onSelectProject(proj)}
                className="border border-[#F8FAFC]/12 bg-[#050507]/70 px-2.5 py-2 text-left hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                <div className="font-mono-tech text-[8.5px] text-[#F59E0B]">
                  {proj.index} · {proj.country}
                </div>
                <div className="font-display text-[11px] font-semibold text-[#F8FAFC] truncate mt-0.5">
                  {proj.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Persistent Act Jump Rail */}
      <div className="absolute bottom-3 sm:bottom-4 inset-x-0 z-40 px-5 sm:px-8 flex items-center justify-between">
        <div className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B] hidden sm:block">
          47.3769° N · 8.5417° E
        </div>

        <nav
          aria-label="Act timeline navigation"
          className="pointer-events-auto mx-auto sm:mx-0 flex items-center gap-1.5 sm:gap-2"
        >
          {ACTS.map((item) => {
            const active = item.index === actIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToAct((item.range[0] + item.range[1]) / 2)}
                aria-label={`Jump to ${item.code}: ${item.title}`}
                className={`group flex items-center gap-1.5 px-1.5 py-1 cursor-pointer transition-all`}
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    active ? 'w-7 bg-[#F59E0B]' : 'w-3 bg-[#F8FAFC]/25 group-hover:bg-[#F8FAFC]/60'
                  }`}
                />
                <span
                  className={`hidden lg:inline font-mono-tech text-[8.5px] tracking-[0.14em] ${
                    active ? 'text-[#F59E0B]' : 'text-[#64748B] group-hover:text-[#F8FAFC]'
                  }`}
                >
                  0{item.index + 1}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94A3B8] hidden sm:block">
          {String(pct).padStart(2, '0')}%
        </div>
      </div>
    </div>
  );
}
