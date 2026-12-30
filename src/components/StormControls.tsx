import { Wind, ShieldAlert, Sun } from 'lucide-react';
import { STORM_MODES, type StormModeId } from '../data/apexData';

interface StormControlsProps {
  visible: boolean;
  activeMode: StormModeId;
  onSelect: (id: StormModeId) => void;
}

export function StormControls({ visible, activeMode, onSelect }: StormControlsProps) {
  const current = STORM_MODES.find((m) => m.id === activeMode) || STORM_MODES[0];

  const getIcon = (id: StormModeId) => {
    if (id === 'hurricane') return <Wind className="w-3.5 h-3.5" strokeWidth={1.5} />;
    if (id === 'hail') return <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />;
    return <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />;
  };

  return (
    <div
      className={`fixed bottom-16 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl transition-all duration-500 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      <div className="hud-glass p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F8FAFC]/10">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]">
            Act 04 // 3D Storm Arena
          </span>
          <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#CBD5E1]">
            ● {current.status}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {STORM_MODES.map((m) => {
            const active = m.id === activeMode;
            return (
              <button
                key={m.id}
                id={`storm-${m.id}`}
                type="button"
                onClick={() => onSelect(m.id)}
                className={`flex items-center justify-center gap-2 py-2.5 px-2 border font-mono-tech text-[9.5px] sm:text-[10px] uppercase tracking-[0.1em] transition-all cursor-pointer ${
                  active
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#050507] font-medium'
                    : 'border-[#F8FAFC]/12 bg-[#050507]/60 text-[#94A3B8] hover:border-[#F8FAFC]/30 hover:text-[#F8FAFC]'
                }`}
              >
                {getIcon(m.id)}
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 pt-3 border-t border-[#F8FAFC]/[0.08]">
          {current.metrics.map((metric) => (
            <div key={metric.label} className="text-center">
              <div className="font-mono-tech text-[8.5px] sm:text-[9px] uppercase tracking-[0.14em] text-[#64748B]">
                {metric.label}
              </div>
              <div className="font-mono-tech text-xs sm:text-sm text-[#F8FAFC] mt-0.5">
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
