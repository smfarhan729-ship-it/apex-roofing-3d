import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface FooterSectionProps {
  profile: DeviceProfile;
  preselectedSystem?: string;
  onNavigate: (selector: string) => void;
}

interface FormState {
  name: string;
  email: string;
  location: string;
  system: string;
  area: string;
  brief: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  location: '',
  system: 'Architectural Slate',
  area: '',
  brief: '',
};

export function FooterSection({
  profile,
  preselectedSystem,
  onNavigate,
}: FooterSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [locked, setLocked] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedSystem) {
      setForm((f) => ({ ...f, system: preselectedSystem }));
      setLocked(true);
    }
  }, [preselectedSystem]);

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Required field';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Valid email required';
    }
    if (!form.location.trim()) next.location = 'Project location required';
    if (!form.brief.trim() || form.brief.trim().length < 12) {
      next.brief = 'Share a brief architectural note (min 12 chars)';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLocked(true);
    if (!validate()) return;
    const refId = `APX-${Math.floor(100000 + Math.random() * 899999)}`;
    setSubmittedRef(refId);
  };

  const floatClass = (offsetClass: string) => {
    if (locked || profile.reducedMotion || profile.isMobile) {
      return 'translate-x-0 translate-y-0 border-[#F8FAFC]/18';
    }
    return `${offsetClass} border-[#F8FAFC]/10`;
  };

  return (
    <footer
      id="contact"
      className="relative w-full scroll-mt-[72px] bg-[#09090B] border-t border-[#F8FAFC]/[0.08] pt-20 lg:pt-28 pb-12 overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-5">
            <div className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
              06 // Private Consultation
            </div>
            <h2 className="mt-3 font-display font-bold uppercase tracking-[-0.035em] leading-[0.95] text-[#F8FAFC] text-[clamp(2.2rem,5vw,4rem)]">
              Commission Your
              <br />
              Envelope
            </h2>
            <p className="mt-6 text-[14px] sm:text-[15px] leading-relaxed text-[#94A3B8] max-w-md">
              Engage our structural roofing engineers at schematic design for wind-load modeling, concealed drainage routing, and bespoke material sampling delivered to your studio.
            </p>

            <div className="mt-10 pt-8 border-t border-[#F8FAFC]/[0.08] grid grid-cols-2 gap-6 font-mono-tech text-[10px] uppercase tracking-[0.16em]">
              <div>
                <div className="text-[#64748B]">Zurich Studio</div>
                <div className="mt-1 text-[#F8FAFC]">Talstrasse 82</div>
                <div className="text-[#94A3B8] mt-0.5">8001 Zürich, CH</div>
              </div>
              <div>
                <div className="text-[#64748B]">Direct Desk</div>
                <div className="mt-1 text-[#F8FAFC]">eng@apexroofing.arch</div>
                <div className="text-[#94A3B8] mt-0.5">+41 44 580 29 10</div>
              </div>
            </div>
          </div>

          {/* Right Magnetic Grid Consultation Form */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em]">
              <span className={locked ? 'text-[#F59E0B]' : 'text-[#64748B]'}>
                {locked ? '● Architectural Grid Locked' : '○ Focus any field to lock grid'}
              </span>
              {!submittedRef && (
                <button
                  type="button"
                  onClick={() => setLocked((v) => !v)}
                  className="hidden sm:inline-block text-[#94A3B8] hover:text-[#F59E0B] transition-colors"
                >
                  {locked ? 'Release Float' : 'Snap Grid'}
                </button>
              )}
            </div>

            {submittedRef ? (
              <div className="border border-[#F59E0B]/60 bg-[#141418] p-8 sm:p-12 corner-tick">
                <CheckCircle2 className="w-9 h-9 text-[#F59E0B] mb-5" strokeWidth={1.35} />
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]">
                  Dossier Logged · {submittedRef}
                </div>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                  Engineering Brief Received
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#94A3B8] max-w-lg">
                  Thank you, <span className="text-[#F8FAFC]">{form.name}</span>. A principal structural engineer will review your requirements for <span className="text-[#F8FAFC]">{form.system}</span> in <span className="text-[#F8FAFC]">{form.location}</span> and respond within 24 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setForm(INITIAL_FORM);
                    setErrors({});
                    setLocked(false);
                  }}
                  className="mt-8 inline-flex items-center gap-2 border border-[#F8FAFC]/20 px-5 py-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F8FAFC] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Submit Another Brief
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                onFocus={() => setLocked(true)}
                noValidate
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-0 bg-transparent"
              >
                {/* Field 1: Full Name */}
                <div
                  className={`relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    '-translate-x-2 -translate-y-2'
                  )}`}
                >
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    01 / Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Elena Vance"
                    className="mt-2 w-full bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none"
                  />
                  {errors.name && (
                    <span className="mt-1 block font-mono-tech text-[10px] text-[#F59E0B]">
                      {errors.name}
                    </span>
                  )}
                </div>

                {/* Field 2: Email */}
                <div
                  className={`relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    'translate-x-2 -translate-y-1'
                  )}`}
                >
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    02 / Email or Studio *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="studio@architecture.com"
                    className="mt-2 w-full bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none"
                  />
                  {errors.email && (
                    <span className="mt-1 block font-mono-tech text-[10px] text-[#F59E0B]">
                      {errors.email}
                    </span>
                  )}
                </div>

                {/* Field 3: Location */}
                <div
                  className={`relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    '-translate-x-1 translate-y-1'
                  )}`}
                >
                  <label
                    htmlFor="contact-location"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    03 / Project Location *
                  </label>
                  <input
                    id="contact-location"
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Zermatt, Switzerland"
                    className="mt-2 w-full bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none"
                  />
                  {errors.location && (
                    <span className="mt-1 block font-mono-tech text-[10px] text-[#F59E0B]">
                      {errors.location}
                    </span>
                  )}
                </div>

                {/* Field 4: System */}
                <div
                  className={`relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    'translate-x-3 translate-y-0.5'
                  )}`}
                >
                  <label
                    htmlFor="contact-system"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    04 / Roof System
                  </label>
                  <select
                    id="contact-system"
                    value={form.system}
                    onChange={(e) => setForm({ ...form, system: e.target.value })}
                    className="mt-2 w-full bg-[#141418] text-[15px] text-[#F8FAFC] focus:outline-none"
                  >
                    <option>Architectural Slate</option>
                    <option>Standing-Seam Titanium Zinc</option>
                    <option>Solar-Integrated Glass Tile</option>
                    <option>Kiln-Fired Terracotta Tile</option>
                    <option>Impact-Rated Composite Shingle</option>
                  </select>
                </div>

                {/* Field 5: Area */}
                <div
                  className={`sm:col-span-2 relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    'translate-x-1 translate-y-2'
                  )}`}
                >
                  <label
                    htmlFor="contact-area"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    05 / Estimated Roof Area (m²)
                  </label>
                  <input
                    id="contact-area"
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    placeholder="e.g. 540 m²"
                    className="mt-2 w-full bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none"
                  />
                </div>

                {/* Field 6: Project Brief */}
                <div
                  className={`sm:col-span-2 relative bg-[#141418] border p-5 transition-all duration-500 ease-out focus-within:border-[#F59E0B] ${floatClass(
                    '-translate-x-1.5 translate-y-3'
                  )}`}
                >
                  <label
                    htmlFor="contact-brief"
                    className="block font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#64748B]"
                  >
                    06 / Architectural Brief *
                  </label>
                  <textarea
                    id="contact-brief"
                    rows={3}
                    value={form.brief}
                    onChange={(e) => setForm({ ...form, brief: e.target.value })}
                    placeholder="Pitch geometry, site climate, target completion window..."
                    className="mt-2 w-full resize-none bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-[#64748B]/60 focus:outline-none"
                  />
                  {errors.brief && (
                    <span className="mt-1 block font-mono-tech text-[10px] text-[#F59E0B]">
                      {errors.brief}
                    </span>
                  )}
                </div>

                {/* Submit Row */}
                <div
                  className={`sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0F0F13] border p-5 transition-all duration-500 ease-out ${floatClass(
                    'translate-y-4'
                  )}`}
                >
                  <span className="font-mono-tech text-[10px] text-[#64748B]">
                    NDA available upon request · Response within 24h
                  </span>
                  <button
                    id="btn-submit-brief"
                    type="submit"
                    data-cursor="SEND"
                    className="inline-flex items-center justify-center gap-2.5 bg-[#F59E0B] px-7 py-3.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#09090B] hover:bg-[#FBBF24] transition-colors"
                  >
                    Transmit Brief
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Architectural Credits Bar */}
        <div className="mt-24 pt-8 border-t border-[#F8FAFC]/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
          <div>
            © {new Date().getFullYear()} APEX Roofing Engineering — All Rights Reserved
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('#hero')}
              className="hover:text-[#F8FAFC] transition-colors"
            >
              Back to Top
            </button>
            <a
              href="https://github.com/smfarhan729-ship-it/apex-roofing-3d"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F59E0B] transition-colors inline-flex items-center gap-1"
            >
              GitHub Repo
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
