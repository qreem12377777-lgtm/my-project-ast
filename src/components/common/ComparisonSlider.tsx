import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ComparisonSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  maskSrc?: string;
  showMask?: boolean;
  maskOpacity?: number;
  className?: string;
  initialPosition?: number;
}

export function ComparisonSlider({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  maskSrc,
  showMask = false,
  maskOpacity = 0.65,
  className = '',
  initialPosition = 50,
}: ComparisonSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative overflow-hidden select-none cursor-ew-resize bg-slate-900 ${className}`}
      role="slider"
      aria-label="Satellite before and after comparison slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPosition((p) => Math.max(2, p - 4));
        if (e.key === 'ArrowRight') setPosition((p) => Math.min(98, p + 4));
      }}
    >
      {/* After (right base layer) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-full h-full object-cover block pointer-events-none"
      />

      {/* Optional AI change mask over the after image */}
      {showMask && maskSrc && (
        <img
          src={maskSrc}
          alt="AI detected change mask overlay"
          draggable={false}
          style={{ opacity: maskOpacity }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none mix-blend-screen"
        />
      )}

      {/* Before (clipped left layer) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover block"
        />
      </div>

      {/* Measured subtle labels */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-[11px] font-medium text-slate-100 border border-white/10">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-[11px] font-medium text-slate-100 border border-white/10">
        {afterLabel}
      </div>

      {/* Curtain divider & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-cyan-400/90 shadow-[0_0_12px_rgba(34,211,238,0.65)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-slate-950/90 border border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-lg">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
