import { useState, useEffect, useCallback } from 'react';
import { Scene3D } from './components/Scene3D';
import { BootOverlay } from './components/BootOverlay';
import { HudNavbar } from './components/HudNavbar';
import { CadPortalTransition } from './components/CadPortalTransition';
import { EditorialScroll } from './components/EditorialScroll';
import { ClassicCvView } from './components/ClassicCvView';
import { CadCursor } from './components/CadCursor';
import { FactoryControlBar } from './components/FactoryControlBar';
import type { Lang } from './data/portfolioData';

export function App() {
  const [booted, setBooted] = useState(false);
  const [poweredOn, setPoweredOn] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [nightShift, setNightShift] = useState(false);
  const [eStop, setEStop] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [classicMode, setClassicMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [signPulseCount, setSignPulseCount] = useState(0);

  const handleBootComplete = useCallback(() => {
    setBooted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      const p = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      setScrollProgress(p);
      setActiveChapter(Math.min(5, Math.round(p * 5)));
      if (p > 0.03) {
        setPoweredOn(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [classicMode]);

  const handleJumpToChapter = useCallback((idx: number) => {
    setPoweredOn(true);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      window.scrollTo({ top: maxScroll * (idx / 5), behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(`chapter-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#151d2e] text-slate-100">
      <CadCursor />
      {!booted && <BootOverlay onComplete={handleBootComplete} />}

      <HudNavbar
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        onJumpToChapter={handleJumpToChapter}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'fr' : 'en'))}
        classicMode={classicMode}
        onToggleClassicMode={() => setClassicMode((prev) => !prev)}
      />

      {!classicMode && (
        <>
          <Scene3D
            scrollProgress={scrollProgress}
            pulseCount={pulseCount}
            signPulseCount={signPulseCount}
            poweredOn={poweredOn}
            exploded={exploded}
            nightShift={nightShift}
            eStop={eStop}
          />
          <CadPortalTransition scrollProgress={scrollProgress} />
          <EditorialScroll
            lang={lang}
            activeChapter={activeChapter}
            onJumpToChapter={handleJumpToChapter}
            onTriggerPulse={() => setPulseCount((c) => c + 1)}
            onTriggerSignPulse={() => setSignPulseCount((c) => c + 1)}
          />
          {scrollProgress >= 0.36 && (
            <FactoryControlBar
              lang={lang}
              exploded={exploded}
              onToggleExploded={() => setExploded((prev) => !prev)}
              nightShift={nightShift}
              onToggleNightShift={() => setNightShift((prev) => !prev)}
              eStop={eStop}
              onToggleEStop={() => {
                setEStop((prev) => !prev);
                setPoweredOn(true);
              }}
              poweredOn={poweredOn}
            />
          )}
        </>
      )}

      {classicMode && <ClassicCvView lang={lang} />}
    </div>
  );
}

export default App;
