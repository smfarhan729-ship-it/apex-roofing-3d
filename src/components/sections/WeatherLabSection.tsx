import { useState } from 'react';
import { Wind, CloudRain, ShieldAlert, Sun } from 'lucide-react';
import { WEATHER_LAB_MODES, type WeatherModeId } from '../../data/roofingData';
import { WeatherLabScene } from '../../three/scenes/WeatherLabScene';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';
import { TelemetryCounter } from '../ui/TelemetryCounter';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface WeatherLabSectionProps {
  profile: DeviceProfile;
}

export function WeatherLabSection({ profile }: WeatherLabSectionProps) {
  const [mode, setMode] = useState<WeatherModeId>('wind');
  const activeMode = WEATHER_LAB_MODES.find((m) => m.id === mode) || WEATHER_LAB_MODES[0];

  const getIcon = (id: WeatherModeId) => {
    switch (id) {
      case 'wind':
        return <Wind className="w-4 h-4" strokeWidth={1.5} />;
      case 'rain':
        return <CloudRain className="w-4 h-4" strokeWidth={1.5} />;
      case 'hail':
        return <ShieldAlert className="w-4 h-4" strokeWidth={1.5} />;
      case 'thermal':
        return <Sun className="w-4 h-4" strokeWidth={1.5} />;
    }
  };

  return (
    <section
      id="weather-lab"
      className="relative w-full scroll-mt-[72px] bg-[#0B0C10] border-t border-[#F8FAFC]/[0.08] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
              04 // Extreme Weather Lab
            </div>
            <h2 className="mt-3 font-display font-bold uppercase tracking-[-0.035em] leading-[0.95] text-[#F8FAFC] text-[clamp(2.1rem,5vw,4.2rem)]">
              Tested Beyond
              <br />
              Atmospheric Limits
            </h2>
          </div>

          <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8] border border-[#F8FAFC]/12 bg-[#141418] px-4 py-2.5 self-start lg:self-end">
            <span className="text-[#F59E0B] mr-2">●</span>
            {activeMode.statusTag}
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#F8FAFC]/12 border-b-0 bg-[#141418]">
          {WEATHER_LAB_MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                id={`weather-${m.id}`}
                type="button"
                onClick={() => setMode(m.id)}
                className={`group flex items-center gap-3 px-4 sm:px-6 py-4 text-left border-b lg:border-b-0 lg:border-r last:border-r-0 border-[#F8FAFC]/10 transition-colors relative ${
                  active
                    ? 'bg-[#1B1B21] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#18181D]'
                }`}
              >
                <span className={active ? 'text-[#F59E0B]' : 'text-[#64748B] group-hover:text-[#F8FAFC]'}>
                  {getIcon(m.id)}
                </span>
                <div className="min-w-0">
                  <div className="font-mono-tech text-[9px] tracking-[0.18em] text-[#64748B]">
                    {m.code}
                  </div>
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] truncate mt-0.5">
                    {m.shortLabel}
                  </div>
                </div>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F59E0B]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Simulation Chamber */}
        <div className="relative h-[380px] sm:h-[460px] lg:h-[520px] w-full border border-[#F8FAFC]/12 bg-[#09090B] overflow-hidden">
          <WebGLErrorBoundary label="Extreme Weather Particle Lab">
            <WeatherLabScene
              mode={mode}
              dpr={profile.dpr}
              particleScale={profile.particleScale}
              reducedMotion={profile.reducedMotion}
            />
          </WebGLErrorBoundary>

          {/* Subtle Chamber Overlay Readout */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between">
            <div className="bg-[#09090B]/75 backdrop-blur-md border border-[#F8FAFC]/12 px-3.5 py-2">
              <div className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#F59E0B]">
                {activeMode.code} — Cutaway Chamber
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-[#F8FAFC] mt-0.5">
                {activeMode.label}
              </div>
            </div>
            <div className="hidden sm:block font-mono-tech text-[10px] tracking-[0.2em] text-[#64748B] bg-[#09090B]/65 px-3 py-1.5 backdrop-blur-sm">
              EN-14437 / UL-2218 PROTOCOL
            </div>
          </div>

          {/* Strata Legend */}
          <div className="pointer-events-none hidden md:flex items-center gap-5 absolute bottom-4 left-4 bg-[#09090B]/72 backdrop-blur-md border border-[#F8FAFC]/10 px-4 py-2 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#94A3B8]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#3B424E] inline-block" /> Outer Shell
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#F59E0B] inline-block" /> Membrane Datum
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#A38862] inline-block" /> PIR Core
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#2E2620] inline-block" /> Glulam Deck
            </span>
          </div>
        </div>

        {/* Bottom Description & Animated Telemetry Counters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#F8FAFC]/12 border-t-0 bg-[#141418]">
          <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#F8FAFC]/10 flex items-center">
            <p className="text-[14px] leading-relaxed text-[#94A3B8]">
              {activeMode.description}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#F8FAFC]/10">
            {activeMode.metrics.map((metric) => (
              <div key={metric.label} className="p-6 sm:p-8 flex flex-col justify-center">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
                  {metric.label}
                </span>
                <div className="mt-2 text-2xl sm:text-3xl font-medium text-[#F8FAFC]">
                  <TelemetryCounter
                    value={metric.value}
                    decimals={metric.decimals ?? 0}
                    suffix={metric.unit}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
