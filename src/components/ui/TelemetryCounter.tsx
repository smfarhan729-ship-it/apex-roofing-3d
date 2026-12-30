import { useEffect, useRef, useState } from 'react';

interface TelemetryCounterProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  className?: string;
}

export function TelemetryCounter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 680,
  className = '',
}: TelemetryCounterProps) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const startVal = fromRef.current;
    const endVal = value;
    const startTime = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || startVal === endVal) {
      setDisplay(endVal);
      fromRef.current = endVal;
      return;
    }

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = endVal;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, durationMs]);

  const formatted = display.toFixed(decimals);

  return (
    <span className={`font-mono-tech ${className}`}>
      {prefix}
      {formatted}
      {suffix && <span className="ml-1 text-[0.65em] text-[#94A3B8]">{suffix}</span>}
    </span>
  );
}
