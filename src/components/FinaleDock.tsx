import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface FinaleDockProps {
  visible: boolean;
  onFieldLock: () => void;
}

export function FinaleDock({ visible, onFieldLock }: FinaleDockProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  const handleFocus = () => {
    if (!locked) {
      setLocked(true);
      onFieldLock();
    }
  };

  const submitBrief = () => {
    setLocked(true);
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !location.trim()) {
      setError('Complete name, valid email, and project site.');
      return;
    }
    setError(null);
    onFieldLock();
    setRefId(`APX-${Math.floor(100000 + Math.random() * 899999)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitBrief();
  };

  return (
    <div
      className={`fixed bottom-14 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-4xl transition-all duration-700 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-10 pointer-events-none'
      }`}
    >
      <div className="hud-glass p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#F8FAFC]/10">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]">
              Act 06 // Commission Your Monument
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC] leading-tight">
              Private Architectural Consultation
            </h3>
          </div>
          <div className="flex items-center gap-4 font-mono-tech text-[9.5px] uppercase tracking-[0.18em]">
            <span className={locked ? 'text-[#F59E0B]' : 'text-[#64748B]'}>
              {locked ? '● Grid Locked' : '○ Focus to Lock'}
            </span>
            <a
              href="https://github.com/smfarhan729-ship-it/apex-roofing-3d"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#F59E0B] transition-colors"
            >
              GitHub <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        {refId ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#F59E0B] shrink-0" strokeWidth={1.4} />
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F59E0B]">
                  Dossier Logged · {refId}
                </div>
                <p className="text-sm text-[#E2E8F0]">
                  Thank you, {name}. Engineering desk responds within 24h for {location}.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRefId(null);
                setName('');
                setEmail('');
                setLocation('');
                setLocked(false);
              }}
              className="inline-flex items-center gap-2 border border-[#F8FAFC]/20 px-4 py-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F8FAFC] hover:border-[#F59E0B] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> New Brief
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onFocus={handleFocus} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 sm:gap-2">
              <div
                className={`border bg-[#050507]/75 px-3.5 py-2.5 transition-all duration-400 ${
                  locked
                    ? 'translate-y-0 border-[#F59E0B]/55'
                    : 'sm:-translate-y-1 border-[#F8FAFC]/15'
                }`}
              >
                <label htmlFor="finale-name" className="block font-mono-tech text-[8.5px] uppercase tracking-[0.18em] text-[#64748B]">
                  Name
                </label>
                <input
                  id="finale-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none mt-0.5"
                />
              </div>

              <div
                className={`border bg-[#050507]/75 px-3.5 py-2.5 transition-all duration-400 ${
                  locked
                    ? 'translate-y-0 border-[#F59E0B]/55'
                    : 'sm:translate-y-1 border-[#F8FAFC]/15'
                }`}
              >
                <label htmlFor="finale-email" className="block font-mono-tech text-[8.5px] uppercase tracking-[0.18em] text-[#64748B]">
                  Email
                </label>
                <input
                  id="finale-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="studio@apex.arch"
                  className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none mt-0.5"
                />
              </div>

              <div
                className={`border bg-[#050507]/75 px-3.5 py-2.5 transition-all duration-500 ${
                  locked
                    ? 'translate-y-0 border-[#F59E0B]/55'
                    : 'sm:-translate-y-1 border-[#F8FAFC]/15'
                }`}
              >
                <label htmlFor="finale-location" className="block font-mono-tech text-[8.5px] uppercase tracking-[0.18em] text-[#64748B]">
                  Project Site
                </label>
                <input
                  id="finale-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Zermatt, CH"
                  className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none mt-0.5"
                />
              </div>

              <button
                id="btn-finale-submit"
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  submitBrief();
                }}
                className="relative z-10 flex items-center justify-center gap-2 bg-[#F59E0B] px-5 py-3 sm:py-0 font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#050507] hover:bg-[#FBBF24] transition-colors cursor-pointer"
              >
                Transmit
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            {error && (
              <p className="mt-2 font-mono-tech text-[10px] text-[#F59E0B]">{error}</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
