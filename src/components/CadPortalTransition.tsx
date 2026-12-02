interface CadPortalTransitionProps {
  scrollProgress: number;
}

/**
 * Original GII CAD Laser Scan & Blueprint Portal Transition:
 * Fires after zooming into the CRT monitor (0.23 -> 0.255), holds opaque
 * across the 0.285 scene switch, and exits cleanly by 0.36 before TexTrack (0.40).
 */
export function CadPortalTransition({ scrollProgress }: CadPortalTransitionProps) {
  const enter = Math.min(1, Math.max(0, (scrollProgress - 0.232) / 0.045));
  const exit = Math.min(1, Math.max(0, 1 - (scrollProgress - 0.315) / 0.045));
  const opacity = enter * exit;
  const active = opacity > 0.005;

  const sweepPct = Math.min(100, Math.max(0, ((scrollProgress - 0.232) / 0.128) * 100));

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden transition-opacity duration-200 ease-out"
      style={{
        opacity,
        visibility: active ? 'visible' : 'hidden',
      }}
    >
      {/* CAD Blueprint Grid Analysis Backdrop (studio navy matched to prevent black flash) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0,240,255,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,240,255,0.11) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          backgroundColor: 'rgba(13, 21, 36, 0.84)',
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* Sweeping Cyan/Amber CAD Laser Beam */}
      <div
        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_24px_4px_rgba(0,240,255,0.65)]"
        style={{ top: `${sweepPct}%` }}
      />

      {/* Center Minimal Engineering Portal Status */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="glass-pill flex flex-col items-center gap-2 rounded-2xl px-6 py-4 text-center">
          <span className="font-mono text-[10px] tracking-[0.25em] text-amber-400">
            PORTAL // CAD_DIGITAL_TWIN
          </span>
          <p className="font-mono text-xs sm:text-sm font-semibold text-white">
            INITIALIZING 3D_INDUSTRY_WORKCELL... {Math.round(sweepPct)}%
          </p>
        </div>
      </div>
    </div>
  );
}
