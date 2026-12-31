import { Volume2, VolumeX, Sun, CloudRain, CloudLightning, Sunset, ArrowUpRight } from 'lucide-react';
import {
  ACTS,
  CASE_STUDIES,
  ROOF_LAYERS,
  ROOF_MATERIALS,
  TIME_OPTIONS,
  WEATHER_OPTIONS,
  type EstateCaseStudy,
  type RoofMaterialId,
  type TimeOfDayId,
  type WeatherModeId,
} from '../data/apexData';

interface CinemaHUDProps {
  entered: boolean;
  progress: number;
  actIndex: number;
  isDarkBackdrop: boolean;
  sfxEnabled: boolean;
  material: RoofMaterialId;
  timeOfDay: TimeOfDayId;
  weatherMode: WeatherModeId;
  selectedProject: EstateCaseStudy | null;
  onToggleSfx: () => void;
  onJumpToAct: (targetProgress: number) => void;
  onSelectMaterial: (id: RoofMaterialId) => void;
  onSelectTime: (id: TimeOfDayId) => void;
  onSelectWeather: (id: WeatherModeId) => void;
  onSelectProject: (p: EstateCaseStudy) => void;
}

export function CinemaHUD({
  entered,
  progress,
  actIndex,
  isDarkBackdrop,
  sfxEnabled,
  material,
  timeOfDay,
  weatherMode,
  selectedProject,
  onToggleSfx,
  onJumpToAct,
  onSelectMaterial,
  onSelectTime,
  onSelectWeather,
  onSelectProject,
}: CinemaHUDProps) {
  const act = ACTS[actIndex] || ACTS[0];
  const activeMat = ROOF_MATERIALS.find((m) => m.id === material) || ROOF_MATERIALS[0];
  const activeWeather = WEATHER_OPTIONS.find((w) => w.id === weatherMode) || WEATHER_OPTIONS[0];

  const glassClass = isDarkBackdrop ? 'glass-dark text-[#FAF9F6]' : 'glass-light text-[#141414]';
  const mutedText = isDarkBackdrop ? 'text-[#FAF9F6]/70' : 'text-[#5F5A52]';

  // Act 1 Editorial Hero fade out cleanly as drone approaches
  const heroOpacity = entered && progress < 0.16 ? Math.max(0, 1 - Math.max(0, (progress - 0.08) / 0.07)) : 0;
  const heroShiftY = progress * -90;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Subtle top-edge reading veil on bright daylight */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-28 transition-opacity duration-500 ${
          isDarkBackdrop
            ? 'bg-gradient-to-b from-[#141414]/55 to-transparent'
            : 'bg-gradient-to-b from-[#FAF9F6]/38 to-transparent'
        }`}
      />

      {/* ==================== TOP BAR ==================== */}
      <header className="absolute top-0 inset-x-0 flex items-center justify-between px-5 sm:px-8 lg:px-10 pt-5 sm:pt-6">
        <button
          type="button"
          onClick={() => onJumpToAct(0)}
          className={`pointer-events-auto flex items-center gap-3 px-3.5 py-2 transition-all duration-300 cursor-pointer ${glassClass}`}
        >
          <svg width="20" height="20" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path d="M4 22L18 9L32 22H27.8L18 13.1L8.2 22H4Z" fill="currentColor" />
            <rect x="11" y="24.5" width="14" height="2.2" fill="#C89B3C" />
          </svg>
          <div className="text-left leading-none">
            <span className="font-editorial text-sm font-semibold tracking-[0.08em] block">
              APEX
            </span>
            <span className={`font-ui text-[9px] uppercase tracking-[0.16em] ${mutedText}`}>
              {act.label} · {act.chapter}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onJumpToAct(0.95)}
            className="hidden sm:inline-flex pointer-events-auto items-center gap-1.5 bg-[#141414] px-4 py-2.5 font-ui text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#C89B3C] hover:text-[#141414] transition-colors cursor-pointer"
          >
            Free Estimate
          </button>
          <button
            id="btn-sfx-toggle"
            type="button"
            onClick={onToggleSfx}
            aria-pressed={sfxEnabled}
            className={`pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2.5 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${glassClass}`}
          >
            {sfxEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#C89B3C]" strokeWidth={1.8} />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-60" strokeWidth={1.8} />
            )}
            <span>{sfxEnabled ? 'SFX: ON' : 'SFX: OFF'}</span>
          </button>
        </div>
      </header>

      {/* ==================== ACT 1: EDITORIAL GOLDEN-HOUR HEADLINE ==================== */}
      {heroOpacity > 0.02 && (
        <div
          className="absolute inset-x-0 top-[11%] sm:top-[12%] flex flex-col items-center text-center px-5"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${heroShiftY}px, 0)`,
          }}
        >
          <div className="font-ui text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#141414]/85 bg-[#FAF9F6]/78 backdrop-blur-sm px-4 py-1.5 mb-3">
            Luxury Residential Roofing
          </div>
          <h1
            className="font-editorial font-medium text-[#141414] leading-[1.03] tracking-[-0.02em] text-[clamp(2rem,5.2vw,4.9rem)] max-w-4xl"
            style={{ textShadow: '0 4px 24px rgba(250, 249, 246, 0.85)' }}
          >
            Architectural Roofing,
            <span className="italic block text-[#9E7422]">Perfected.</span>
          </h1>
          <p className="mt-3 max-w-lg text-[13px] sm:text-[14.5px] text-[#2A2825] bg-[#FAF9F6]/70 backdrop-blur-sm px-4 py-1.5 leading-relaxed">
            Engineered slate, standing-seam metal, clay tile, and dimensional shingles crafted for enduring modern estates.
          </p>
          <div className="mt-4 font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#141414] bg-[#FAF9F6]/80 backdrop-blur-sm px-3.5 py-1.5 animate-gentle-drift">
            Scroll to tour the estate ↓
          </div>
        </div>
      )}

      {/* ==================== ACT 2: ARCHITECTURAL CUTAWAY CALLOUTS ==================== */}
      <div
        className={`hidden md:flex flex-col gap-2 absolute left-8 lg:left-10 top-1/2 -translate-y-1/2 w-[280px] transition-all duration-500 ${
          entered && actIndex === 1 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6'
        }`}
      >
        <div className="glass-light text-[#141414] p-4">
          <div className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67E2B] pb-2 mb-2.5 border-b border-[#141414]/10">
            5-Layer Roof Protection
          </div>
          <ul className="space-y-2.5">
            {ROOF_LAYERS.map((l) => (
              <li key={l.index}>
                <div className="flex items-baseline justify-between font-ui text-[11px] font-semibold">
                  <span>
                    <span className="text-[#C89B3C] mr-1.5">{l.index}</span>
                    {l.title}
                  </span>
                  <span className="text-[9.5px] font-normal text-[#5F5A52]">{l.thickness}</span>
                </div>
                <p className="text-[11px] text-[#4E4A44] leading-snug mt-0.5">{l.protection}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Act 2 Mobile Compact Card */}
      <div
        className={`md:hidden fixed bottom-16 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] transition-all duration-500 ${
          entered && actIndex === 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="glass-light text-[#141414] p-4 text-center">
          <div className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67E2B]">
            5-Layer Architectural Cutaway
          </div>
          <p className="text-[11.5px] text-[#4E4A44] mt-1">
            Outer Cladding · Synthetic Underlayment · Ice &amp; Water Shield · Plywood Deck · Timber Rafters
          </p>
        </div>
      </div>

      {/* ==================== ACT 3: MATERIAL & DAYLIGHT STUDIO ==================== */}
      <div
        className={`fixed bottom-16 sm:bottom-11 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-4xl transition-all duration-500 ${
          entered && actIndex === 2
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        <div className={`p-4 sm:p-5 transition-colors duration-500 ${glassClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-current/10">
            <div>
              <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C89B3C]">
                Live Material &amp; Daylight Studio
              </span>
              <div className="font-editorial text-base sm:text-lg font-medium mt-0.5">
                {activeMat.name}
                <span className={`font-ui text-xs font-normal ml-2.5 hidden sm:inline ${mutedText}`}>
                  {activeMat.windRating} · {activeMat.warranty} Warranty · {activeMat.lifespan}
                </span>
              </div>
            </div>

            {/* Time of Day Toggle */}
            <div className="flex items-center gap-1 bg-current/[0.06] p-1">
              {TIME_OPTIONS.map((t) => {
                const active = t.id === timeOfDay;
                const shortTime = t.id === 'noon' ? 'Noon' : t.id === 'golden' ? 'Golden' : 'Dusk';
                return (
                  <button
                    key={t.id}
                    id={`time-${t.id}`}
                    type="button"
                    onClick={() => onSelectTime(t.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-ui text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C89B3C] text-[#141414]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    {t.id === 'noon' ? (
                      <Sun className="w-3 h-3" />
                    ) : t.id === 'golden' ? (
                      <Sunset className="w-3 h-3" />
                    ) : null}
                    <span>{shortTime}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Swappable PBR Materials */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ROOF_MATERIALS.map((mat) => {
              const active = mat.id === material;
              return (
                <button
                  key={mat.id}
                  id={`mat-${mat.id}`}
                  type="button"
                  onClick={() => onSelectMaterial(mat.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#C89B3C] bg-[#C89B3C]/15'
                      : 'border-current/15 hover:border-current/35'
                  }`}
                >
                  <span
                    className="w-4 h-4 shrink-0 border border-current/25"
                    style={{ background: mat.swatchCss }}
                  />
                  <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap">
                    {mat.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================== ACT 4: REAL-WORLD WEATHER TEST ==================== */}
      <div
        className={`fixed bottom-16 sm:bottom-11 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl transition-all duration-500 ${
          entered && actIndex === 3
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        <div className={`p-4 sm:p-5 transition-colors duration-500 ${glassClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-current/10">
            <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C89B3C]">
              Real-World Weather Test
            </span>
            <div className="flex items-center gap-3 font-ui text-[10px]">
              {activeWeather.stats.map((s) => (
                <span key={s.label} className={mutedText}>
                  {s.label}: <strong className={isDarkBackdrop ? 'text-[#FAF9F6]' : 'text-[#141414]'}>{s.value}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {WEATHER_OPTIONS.map((w) => {
              const active = w.id === weatherMode;
              return (
                <button
                  key={w.id}
                  id={`weather-${w.id}`}
                  type="button"
                  onClick={() => onSelectWeather(w.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 border font-ui text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C89B3C] bg-[#C89B3C] text-[#141414]'
                      : 'border-current/15 hover:border-current/40'
                  }`}
                >
                  {w.id === 'rain' ? (
                    <CloudRain className="w-3.5 h-3.5" />
                  ) : w.id === 'hail' ? (
                    <CloudLightning className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                  <span>{w.label}</span>
                </button>
              );
            })}
          </div>
          <p className={`mt-2.5 text-[12px] hidden sm:block ${mutedText}`}>{activeWeather.headline}</p>
        </div>
      </div>

      {/* ==================== ACT 5: ESTATE CASE-STUDY CARDS ==================== */}
      <div
        className={`fixed bottom-16 sm:bottom-11 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-4xl transition-all duration-500 ${
          entered && actIndex === 4 && !selectedProject
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CASE_STUDIES.map((cs) => (
            <button
              key={cs.id}
              id={`case-${cs.id}`}
              type="button"
              onClick={() => onSelectProject(cs)}
              className="group glass-light text-[#141414] p-4 text-left hover:border-[#C89B3C] transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-ui text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#A67E2B]">
                    {cs.location}
                  </div>
                  <h3 className="font-editorial text-lg font-medium mt-0.5 leading-snug">
                    {cs.title}
                  </h3>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#C89B3C] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#141414]/10 flex items-center justify-between font-ui text-[10px] text-[#5F5A52]">
                <span>{cs.windRating}</span>
                <span className="font-semibold text-[#141414]">{cs.warranty.split(' ')[0]}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ==================== BOTTOM CHAPTER RAIL ==================== */}
      <div className="absolute bottom-3 sm:bottom-4 inset-x-0 z-40 px-5 sm:px-8 flex items-center justify-center">
        <nav
          aria-label="Estate tour chapters"
          className={`pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 transition-colors duration-300 ${glassClass}`}
        >
          {ACTS.map((item) => {
            const active = item.index === actIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToAct((item.range[0] + item.range[1]) / 2)}
                aria-label={`Go to chapter ${item.label}: ${item.chapter}`}
                className="flex items-center gap-1.5 px-1.5 py-1 cursor-pointer"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    active
                      ? 'w-6 bg-[#C89B3C]'
                      : isDarkBackdrop
                        ? 'w-3 bg-[#FAF9F6]/30 hover:bg-[#FAF9F6]/70'
                        : 'w-3 bg-[#141414]/25 hover:bg-[#141414]/60'
                  }`}
                />
                <span
                  className={`hidden md:inline font-ui text-[9px] font-semibold tracking-[0.12em] ${
                    active ? 'text-[#C89B3C]' : mutedText
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
