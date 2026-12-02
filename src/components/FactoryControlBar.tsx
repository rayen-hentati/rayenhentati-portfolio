import { useEffect, useRef } from 'react';
import { Layers, Moon, Sun, OctagonAlert } from 'lucide-react';
import type { Lang } from '../data/portfolioData';

interface FactoryControlBarProps {
  lang: Lang;
  exploded: boolean;
  onToggleExploded: () => void;
  nightShift: boolean;
  onToggleNightShift: () => void;
  eStop: boolean;
  onToggleEStop: () => void;
  poweredOn: boolean;
}

export function FactoryControlBar({
  lang,
  exploded,
  onToggleExploded,
  nightShift,
  onToggleNightShift,
  eStop,
  onToggleEStop,
  poweredOn,
}: FactoryControlBarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Live Real-Time Oscilloscope Waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = eStop ? '#ef4444' : poweredOn ? '#00f0ff' : '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();

      for (let x = 0; x < w; x++) {
        const amp = eStop ? 0 : poweredOn ? 8 : 3;
        const freq = eStop ? 0.02 : 0.14;
        const y =
          h / 2 +
          Math.sin(x * freq + phase) * amp +
          (poweredOn && !eStop ? Math.sin(x * 0.35 - phase * 2) * 2.5 : 0);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      phase += eStop ? 0.02 : 0.12;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [eStop, poweredOn]);

  return (
    <div className="no-print glass-pill fixed bottom-4 right-4 sm:right-8 z-30 flex items-center gap-2 rounded-2xl p-2">
      {/* Live Oscilloscope */}
      <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-900/90 px-2.5 py-1.5 border border-white/5">
        <span className="font-mono text-[9px] text-slate-400">OSC</span>
        <canvas ref={canvasRef} width={72} height={24} className="block" />
      </div>

      {/* Explode CAD Assembly */}
      <button
        type="button"
        onClick={onToggleExploded}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[10px] font-semibold transition cursor-pointer ${
          exploded
            ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
            : 'bg-white/5 text-slate-200 hover:bg-white/10'
        }`}
        title="Explode 3D CAD Assembly"
      >
        <Layers className="h-3.5 w-3.5" />
        <span>{lang === 'fr' ? 'ÉCLATÉ CAD' : 'EXPLODE CAD'}</span>
      </button>

      {/* Night Shift Lighting */}
      <button
        type="button"
        onClick={onToggleNightShift}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[10px] font-semibold transition cursor-pointer ${
          nightShift
            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
            : 'bg-white/5 text-slate-200 hover:bg-white/10'
        }`}
        title="Toggle Night Shift"
      >
        {nightShift ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
        <span className="hidden md:inline">{nightShift ? 'NIGHT' : 'DAY'}</span>
      </button>

      {/* Emergency Stop */}
      <button
        type="button"
        onClick={onToggleEStop}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[10px] font-bold transition cursor-pointer ${
          eStop
            ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40'
            : 'bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25'
        }`}
        title="Emergency Stop"
      >
        <OctagonAlert className="h-3.5 w-3.5" />
        <span>E-STOP</span>
      </button>
    </div>
  );
}
