import { FileText, Globe } from 'lucide-react';
import type { Lang } from '../data/portfolioData';

interface HudNavbarProps {
  activeChapter: number;
  scrollProgress: number;
  onJumpToChapter: (index: number) => void;
  lang: Lang;
  onToggleLang: () => void;
  classicMode: boolean;
  onToggleClassicMode: () => void;
}

const CHAPTER_LABELS = {
  en: ['WORK', 'TERMINAL', 'PFE · TEXTRACK', 'SIGNCARE', 'STACK', 'UPLINK'],
  fr: ['BUREAU', 'TERMINAL', 'PFE · TEXTRACK', 'SIGNCARE', 'STACK', 'CONTACT'],
};

export function HudNavbar({
  activeChapter,
  scrollProgress,
  onJumpToChapter,
  lang,
  onToggleLang,
  classicMode,
  onToggleClassicMode,
}: HudNavbarProps) {
  const showHeroLockup = !classicMode && scrollProgress < 0.05;

  return (
    <header className="no-print fixed top-0 left-0 right-0 z-30 pointer-events-none">
      {/* Sleek Dark Smoked-Glass Top Wordmark Lockup (Collapses cleanly on scroll) */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out bg-[#06090f]/75 backdrop-blur-xl border-b border-white/10 ${
          showHeroLockup ? 'h-20 sm:h-24 opacity-100 pt-2 pb-1' : 'h-0 opacity-0 py-0 border-b-0'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8">
          <span className="text-[clamp(2rem,6.5vw,5rem)] font-black leading-[0.9] tracking-[-0.04em] text-white select-none">
            RAYEN
          </span>
          <div className="relative flex h-11 w-11 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full border-2 border-cyan-400/70 bg-slate-900 p-0.5 shadow-lg shadow-cyan-500/20">
            <img
              src="/profile.png"
              alt="Rayen Hentati"
              className="h-full w-full rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#06090f] bg-emerald-400 animate-pulse" />
          </div>
          <span className="text-[clamp(2rem,6.5vw,5rem)] font-black leading-[0.9] tracking-[-0.04em] text-white select-none">
            HENTATI
          </span>
        </div>
      </div>

      {/* Unified Glassy Split-Corner Navigation */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8 py-3">
        {!classicMode ? (
          <nav className="pointer-events-auto glass-pill flex items-center gap-1 sm:gap-2 rounded-full px-3 py-1.5">
            {CHAPTER_LABELS[lang].map((label, idx) => {
              const isActive = activeChapter === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onJumpToChapter(idx)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider transition cursor-pointer ${
                    isActive
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="pointer-events-auto glass-pill font-mono text-xs font-bold tracking-widest text-white px-4 py-2 rounded-full">
            RAYEN HENTATI // CV
          </div>
        )}

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-slate-100 hover:border-cyan-400/50 transition cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleClassicMode}
            className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-slate-100 hover:border-amber-400/50 transition cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">{classicMode ? '3D LAB' : 'QUICK CV'}</span>
          </button>

          {!classicMode && (
            <button
              type="button"
              onClick={() => onJumpToChapter(5)}
              className="rounded-full bg-amber-500 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-slate-950 hover:bg-amber-400 transition cursor-pointer shadow-lg shadow-amber-500/20"
            >
              {lang === 'fr' ? 'CONTACTER' : "LET'S TALK"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
