import { useEffect, useRef, useState } from 'react';

export function CadCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
      const el = e.target as HTMLElement | null;
      setHovering(Boolean(el?.closest('button, a')));
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="no-print hidden md:block fixed top-0 left-0 z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={`relative flex items-center justify-center rounded-full border transition-all duration-150 ${
          hovering
            ? 'h-10 w-10 border-amber-400 bg-amber-400/10 scale-110'
            : 'h-6 w-6 border-cyan-400/60'
        }`}
      >
        <div className="h-1 w-1 rounded-full bg-cyan-300" />
      </div>
      <span className="absolute left-6 top-3 whitespace-nowrap font-mono text-[9px] text-cyan-300/70">
        X:{coords.x} Y:{coords.y}
      </span>
    </div>
  );
}
