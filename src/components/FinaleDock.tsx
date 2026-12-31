import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface FinaleDockProps {
  visible: boolean;
  onClickSound: () => void;
}

export function FinaleDock({ visible, onClickSound }: FinaleDockProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const submitForm = () => {
    onClickSound();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !address.trim()) {
      setError('Please enter your name, a valid email, and property city.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitForm();
  };

  return (
    <div
      className={`fixed bottom-14 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-4xl transition-all duration-700 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-8 pointer-events-none'
      }`}
    >
      <div className="glass-dark text-[#FAF9F6] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#FAF9F6]/12">
          <div>
            <div className="font-ui text-[10px] uppercase tracking-[0.24em] text-[#E6C575]">
              Private Consultation &amp; Free Estimate
            </div>
            <h3 className="font-editorial text-xl sm:text-2xl font-normal text-[#FAF9F6] mt-0.5">
              Elevate Your Residence
            </h3>
          </div>
          <a
            href="https://github.com/smfarhan729-ship-it/apex-roofing-3d"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 font-ui text-[11px] text-[#FAF9F6]/70 hover:text-[#C89B3C] transition-colors"
          >
            GitHub <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {submitted ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#C89B3C] shrink-0" strokeWidth={1.6} />
              <div>
                <div className="font-ui text-sm font-semibold text-[#FAF9F6]">
                  Estimate Request Received
                </div>
                <p className="text-xs text-[#FAF9F6]/75 mt-0.5">
                  Thank you, {name}. Our architectural roofing specialist will contact you within 24 hours regarding {address}.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                setSubmitted(false);
                setName('');
                setEmail('');
                setAddress('');
              }}
              className="inline-flex items-center gap-2 border border-[#FAF9F6]/25 px-4 py-2 font-ui text-[11px] uppercase tracking-[0.14em] text-[#FAF9F6] hover:border-[#C89B3C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="bg-[#FAF9F6]/[0.08] border border-[#FAF9F6]/18 px-3.5 py-2.5 focus-within:border-[#C89B3C] transition-colors">
                <label htmlFor="est-name" className="block font-ui text-[9px] uppercase tracking-[0.18em] text-[#FAF9F6]/60">
                  Full Name
                </label>
                <input
                  id="est-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Laurent"
                  className="w-full bg-transparent text-sm text-[#FAF9F6] placeholder:text-[#FAF9F6]/40 focus:outline-none mt-0.5"
                />
              </div>

              <div className="bg-[#FAF9F6]/[0.08] border border-[#FAF9F6]/18 px-3.5 py-2.5 focus-within:border-[#C89B3C] transition-colors">
                <label htmlFor="est-email" className="block font-ui text-[9px] uppercase tracking-[0.18em] text-[#FAF9F6]/60">
                  Email Address
                </label>
                <input
                  id="est-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah@estate.com"
                  className="w-full bg-transparent text-sm text-[#FAF9F6] placeholder:text-[#FAF9F6]/40 focus:outline-none mt-0.5"
                />
              </div>

              <div className="bg-[#FAF9F6]/[0.08] border border-[#FAF9F6]/18 px-3.5 py-2.5 focus-within:border-[#C89B3C] transition-colors">
                <label htmlFor="est-address" className="block font-ui text-[9px] uppercase tracking-[0.18em] text-[#FAF9F6]/60">
                  City / Property
                </label>
                <input
                  id="est-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Santa Barbara, CA"
                  className="w-full bg-transparent text-sm text-[#FAF9F6] placeholder:text-[#FAF9F6]/40 focus:outline-none mt-0.5"
                />
              </div>

              <button
                id="btn-request-estimate"
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  submitForm();
                }}
                className="relative z-10 inline-flex items-center justify-center gap-2 bg-[#C89B3C] px-5 py-3 sm:py-0 font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[#141414] hover:bg-[#D8AD50] transition-colors cursor-pointer"
              >
                Free Estimate
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            {error && <p className="mt-2 font-ui text-xs text-[#E6C575]">{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
