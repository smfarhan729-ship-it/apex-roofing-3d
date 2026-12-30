import { FORGE_MATERIALS, type ForgeMaterialId } from '../data/apexData';

interface ForgeControlsProps {
  visible: boolean;
  activeMaterial: ForgeMaterialId;
  onSelect: (id: ForgeMaterialId, freq: number) => void;
}

export function ForgeControls({ visible, activeMaterial, onSelect }: ForgeControlsProps) {
  const current = FORGE_MATERIALS.find((m) => m.id === activeMaterial) || FORGE_MATERIALS[0];

  return (
    <div
      className={`fixed bottom-16 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-3xl transition-all duration-500 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      <div className="hud-glass p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F8FAFC]/10">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]">
            Act 03 // Liquid Material Forge
          </div>
          <div className="flex items-center gap-4 font-mono-tech text-[10px] text-[#94A3B8]">
            <span>{current.specs.wind}</span>
            <span className="text-[#F8FAFC]">SRI {current.specs.sri}</span>
            <span className="hidden sm:inline">{current.specs.mass}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FORGE_MATERIALS.map((mat) => {
            const active = mat.id === activeMaterial;
            const shortLabel =
              mat.id === 'obsidian'
                ? 'Obsidian'
                : mat.id === 'copper'
                  ? 'Copper'
                  : mat.id === 'titanium'
                    ? 'Titanium'
                    : 'Solar Glass';
            return (
              <button
                key={mat.id}
                id={`forge-${mat.id}`}
                type="button"
                onClick={() => onSelect(mat.id, mat.chimeFreq)}
                className={`flex items-center gap-2.5 px-3 py-2.5 border text-left transition-all duration-200 cursor-pointer ${
                  active
                    ? 'border-[#F59E0B] bg-[#F59E0B]/14 text-[#F8FAFC]'
                    : 'border-[#F8FAFC]/12 bg-[#050507]/60 text-[#94A3B8] hover:border-[#F8FAFC]/30 hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 shrink-0 border border-[#F8FAFC]/25"
                  style={{ background: mat.swatchCss }}
                />
                <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em] whitespace-nowrap">
                  <span className="sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{mat.name}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-[11.5px] text-[#94A3B8] hidden sm:block">
          {current.tagline}
        </p>
      </div>
    </div>
  );
}
