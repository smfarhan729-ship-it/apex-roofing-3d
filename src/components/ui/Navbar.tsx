import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (selector: string) => void;
}

const NAV_LINKS = [
  { label: 'Systems', href: '#craftsmanship' },
  { label: 'Visualizer', href: '#visualizer' },
  { label: 'Weather Lab', href: '#weather-lab' },
  { label: 'Projects', href: '#projects' },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (href: string) => {
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[65] transition-all duration-300 ${
        scrolled
          ? 'bg-[#09090B]/80 backdrop-blur-md border-b border-[#F8FAFC]/[0.08]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('#hero')}
          data-cursor="HOME"
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 32 32"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
            <path d="M16 4L29 25H23.6L16 12.6L8.4 25H3L16 4Z" fill="#F8FAFC" />
            <rect x="13" y="21.5" width="6" height="3.5" fill="#F59E0B" />
          </svg>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-[0.14em] text-[#F8FAFC]">
              APEX
            </span>
            <span className="font-mono-tech text-[9px] tracking-[0.26em] text-[#94A3B8] mt-[2px]">
              ROOFING ENG.
            </span>
          </div>
        </button>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleLink(link.href)}
              className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#F59E0B] hover:after:w-full after:transition-all after:duration-300"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right CTA + Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleLink('#contact')}
            data-cursor="BRIEF"
            className="hidden sm:inline-flex items-center gap-2 border border-[#F8FAFC]/20 bg-[#141418]/70 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F8FAFC] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
          >
            Consult
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#F8FAFC]/15 bg-[#141418]/80 text-[#F8FAFC]"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#F8FAFC]/[0.08] bg-[#09090B]/95 backdrop-blur-xl px-5 py-6">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link, idx) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleLink(link.href)}
                className="flex items-center justify-between py-3.5 border-b border-[#F8FAFC]/[0.06] text-left font-display text-xl font-semibold tracking-tight text-[#F8FAFC]"
              >
                <span>{link.label}</span>
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#F59E0B]">
                  0{idx + 1}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink('#contact')}
              className="mt-4 flex items-center justify-center gap-2 bg-[#F59E0B] px-5 py-3.5 font-mono-tech text-xs font-medium uppercase tracking-[0.18em] text-[#09090B]"
            >
              Request Engineering Brief
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
