import { useState } from 'react';
import { Move3d, Sun, CloudRain, Moon, Lock, Unlock } from 'lucide-react';
import {
  CONFIGURATOR_MATERIALS,
  LIGHTING_PRESETS,
  type LightingPresetId,
  type RoofMaterialId,
} from '../../data/roofingData';
import { ConfiguratorRoofScene } from '../../three/scenes/ConfiguratorRoofScene';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';
import { TelemetryCounter } from '../ui/TelemetryCounter';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface VisualizerSectionProps {
  profile: DeviceProfile;
}

export function VisualizerSection({ profile }: VisualizerSectionProps) {
  const [material, setMaterial] = useState<RoofMaterialId>('zinc');
  const [pitchDeg, setPitchDeg] = useState(28);
  const [lighting, setLighting] = useState<LightingPresetId>('golden');
  const [orbitUnlocked, setOrbitUnlocked] = useState(false);

  const spec =
    CONFIGURATOR_MATERIALS.find((m) => m.id === material) || CONFIGURATOR_MATERIALS[0];

  const getLightIcon = (id: LightingPresetId) => {
    if (id === 'golden') return <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id === 'storm') return <CloudRain className="w-3.5 h-3.5" strokeWidth={1.5} />;
    return <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />;
  };

  const showTouchToggle = profile.isTouch || profile.isMobile;

  return (
    <section
      id="visualizer"
      className="relative w-full scroll-mt-[72px] bg-[#09090B] border-t border-[#F8FAFC]/[0.08] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
              03 // Interactive 3D Visualizer
            </div>
            <h2 className="mt-3 font-display font-bold uppercase tracking-[-0.035em] leading-[0.95] text-[#F8FAFC] text-[clamp(2.1rem,5vw,4.2rem)]">
              Real-Time Envelope
              <br />
              Configurator
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-[#94A3B8]">
            Swap cladding systems with weighted drop-in transitions, tune roof pitch geometry live, and evaluate surface reflections across three architectural lighting rigs.
          </p>
        </div>

        {/* Configurator Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#F8FAFC]/12 bg-[#141418]">
          {/* 3D WebGL Viewport */}
          <div
            data-cursor={!showTouchToggle || orbitUnlocked ? 'ORBIT' : undefined}
            className="relative lg:col-span-8 h-[420px] sm:h-[520px] lg:h-[640px] bg-[#0B0C10] border-b lg:border-b-0 lg:border-r border-[#F8FAFC]/12 overflow-hidden"
          >
            <WebGLErrorBoundary label="Interactive 3D Roof Configurator">
              <ConfiguratorRoofScene
                material={material}
                pitchDeg={pitchDeg}
                lighting={lighting}
                dpr={profile.dpr}
                reducedMotion={profile.reducedMotion}
                orbitInteractive={orbitUnlocked}
                isTouch={showTouchToggle}
              />
            </WebGLErrorBoundary>

            {/* Top-left live status readout */}
            <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-3 bg-[#09090B]/75 backdrop-blur-md border border-[#F8FAFC]/12 px-3 py-2">
              <Move3d className="w-3.5 h-3.5 text-[#F59E0B]" strokeWidth={1.5} />
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#F8FAFC]">
                {spec.code} · {pitchDeg}° Pitch
              </div>
            </div>

            {/* Mobile Scroll-Safe Orbit Toggle */}
            {showTouchToggle && (
              <button
                id="btn-mobile-orbit-toggle"
                type="button"
                onClick={() => setOrbitUnlocked((v) => !v)}
                className={`absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 px-3.5 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] border backdrop-blur-md transition-colors ${
                  orbitUnlocked
                    ? 'bg-[#F59E0B] text-[#09090B] border-[#F59E0B] font-medium'
                    : 'bg-[#09090B]/85 text-[#F8FAFC] border-[#F8FAFC]/25'
                }`}
              >
                {orbitUnlocked ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    Lock Scroll
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    Interact 3D
                  </>
                )}
              </button>
            )}

            {/* Desktop subtle drag hint */}
            {!showTouchToggle && (
              <div className="pointer-events-none absolute bottom-4 left-4 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8]/80 bg-[#09090B]/60 px-2.5 py-1.5 backdrop-blur-sm">
                Drag to orbit · Scroll to zoom
              </div>
            )}
          </div>

          {/* Technical Control & Telemetry Dock */}
          <div className="lg:col-span-4 flex flex-col justify-between p-5 sm:p-7 gap-7 bg-[#141418]">
            <div className="space-y-7">
              {/* Material Swapper */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8]">
                    Cladding Material
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#F59E0B]">
                    {spec.code}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CONFIGURATOR_MATERIALS.map((mat) => {
                    const active = mat.id === material;
                    return (
                      <button
                        key={mat.id}
                        id={`mat-${mat.id}`}
                        type="button"
                        onClick={() => setMaterial(mat.id)}
                        className={`flex items-center gap-2.5 p-3 border text-left transition-all duration-200 ${
                          active
                            ? 'border-[#F59E0B] bg-[#1B1B21]'
                            : 'border-[#F8FAFC]/10 bg-[#09090B]/50 hover:border-[#F8FAFC]/30'
                        }`}
                      >
                        <span
                          className="w-4 h-4 shrink-0 border border-[#F8FAFC]/20"
                          style={{
                            background: `linear-gradient(135deg, ${mat.swatchColor} 45%, ${mat.swatchAccent} 100%)`,
                          }}
                        />
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#F8FAFC] truncate">
                          {mat.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-[12px] leading-relaxed text-[#94A3B8]">
                  {spec.tagline}
                </p>
              </div>

              {/* Roof Pitch Slider */}
              <div className="pt-5 border-t border-[#F8FAFC]/[0.08]">
                <div className="flex items-center justify-between mb-4">
                  <label
                    htmlFor="pitch-slider"
                    className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8]"
                  >
                    Roof Pitch Angle
                  </label>
                  <span className="font-mono-tech text-sm font-medium text-[#F59E0B]">
                    {pitchDeg}°
                  </span>
                </div>
                <input
                  id="pitch-slider"
                  type="range"
                  min={15}
                  max={55}
                  step={1}
                  value={pitchDeg}
                  onChange={(e) => setPitchDeg(Number(e.target.value))}
                  className="apex-slider"
                />
                <div className="mt-2 flex justify-between font-mono-tech text-[9px] text-[#64748B]">
                  <span>15° LOW</span>
                  <span>35° ALPINE</span>
                  <span>55° MANSARD</span>
                </div>
              </div>

              {/* Lighting Presets */}
              <div className="pt-5 border-t border-[#F8FAFC]/[0.08]">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94A3B8] mb-3">
                  Lighting Rig
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {LIGHTING_PRESETS.map((preset) => {
                    const active = preset.id === lighting;
                    return (
                      <button
                        key={preset.id}
                        id={`light-${preset.id}`}
                        type="button"
                        onClick={() => setLighting(preset.id)}
                        className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 border transition-all duration-200 ${
                          active
                            ? 'border-[#F59E0B] bg-[#F59E0B]/12 text-[#F59E0B]'
                            : 'border-[#F8FAFC]/10 bg-[#09090B]/50 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#F8FAFC]/25'
                        }`}
                      >
                        {getLightIcon(preset.id)}
                        <span className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-center leading-tight">
                          {preset.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Technical Telemetry Grid */}
            <div className="pt-5 border-t border-[#F8FAFC]/12">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] mb-3">
                Live Structural Telemetry
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#09090B]/70 border border-[#F8FAFC]/[0.07] p-3">
                  <div className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#64748B]">
                    Wind Rating
                  </div>
                  <div className="mt-1 text-lg text-[#F8FAFC]">
                    <TelemetryCounter value={spec.windRatingKmh} suffix="km/h" />
                  </div>
                </div>
                <div className="bg-[#09090B]/70 border border-[#F8FAFC]/[0.07] p-3">
                  <div className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#64748B]">
                    Lifespan
                  </div>
                  <div className="mt-1 text-lg text-[#F8FAFC]">
                    <TelemetryCounter value={spec.lifespanYears} suffix="yrs" />
                  </div>
                </div>
                <div className="bg-[#09090B]/70 border border-[#F8FAFC]/[0.07] p-3">
                  <div className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#64748B]">
                    Reflectivity (SRI)
                  </div>
                  <div className="mt-1 text-lg text-[#F8FAFC]">
                    <TelemetryCounter value={spec.thermalReflectivity} suffix="%" />
                  </div>
                </div>
                <div className="bg-[#09090B]/70 border border-[#F8FAFC]/[0.07] p-3">
                  <div className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#64748B]">
                    Mass / Area
                  </div>
                  <div className="mt-1 text-lg text-[#F8FAFC]">
                    <TelemetryCounter value={spec.weightKgM2} decimals={1} suffix="kg/m²" />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between font-mono-tech text-[10px] text-[#94A3B8]">
                <span>Acoustic: {spec.acousticDb} dB STC</span>
                <span className="text-[#F8FAFC]">{spec.fireClass}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
