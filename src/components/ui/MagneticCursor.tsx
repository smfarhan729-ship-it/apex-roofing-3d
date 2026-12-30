import { useEffect, useRef, useState } from 'react';

interface MagneticCursorProps {
  enabled: boolean;
}

export function MagneticCursor({ enabled }: MagneticCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -100, y: -100, rx: -100, ry: -100 });
  const [label, setLabel] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor');
      return;
    }

    document.body.classList.add('has-custom-cursor');
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      const interactive = (e.target as HTMLElement | null)?.closest?.('a, button, input, select, textarea, [role="button"]');
      if (target) {
        const text = target.getAttribute('data-cursor');
        setLabel(text || null);
        setHovering(true);
      } else if (interactive) {
        setLabel(null);
        setHovering(true);
      } else {
        setLabel(null);
        setHovering(false);
      }
    };

    const onLeave = () => setVisible(false);
    const onClick = () => {
      window.setTimeout(() => {
        const el = document.elementFromPoint(pos.current.x, pos.current.y) as HTMLElement | null;
        const target = el?.closest?.('[data-cursor]') as HTMLElement | null;
        setLabel(target ? target.getAttribute('data-cursor') || null : null);
        setHovering(Boolean(target || el?.closest?.('a, button, input, select, textarea, [role="button"]')));
      }, 40);
    };

    const tick = () => {
      pos.current.rx += (pos.current.x - pos.current.rx) * 0.16;
      pos.current.ry += (pos.current.y - pos.current.ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.current.rx}px, ${pos.current.ry}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-1.5 h-1.5 bg-[#F59E0B] transition-opacity duration-200 ${
          visible && !label ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center border transition-[width,height,border-color,background-color,opacity] duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          label
            ? 'w-20 h-20 rounded-full border-[#F59E0B]/80 bg-[#09090B]/75 backdrop-blur-sm'
            : hovering
              ? 'w-11 h-11 rounded-full border-[#F59E0B] bg-[#F59E0B]/10'
              : 'w-8 h-8 rounded-full border-[#F8FAFC]/35 bg-transparent'
        }`}
      >
        {label && (
          <span className="font-mono-tech text-[9px] font-medium tracking-[0.18em] text-[#F8FAFC] uppercase">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
