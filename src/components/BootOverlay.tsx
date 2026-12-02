import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function BootOverlay({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 350);
    }, 1100);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06090f] text-cyan-300 cursor-pointer select-none"
        >
          <div className="w-full max-w-md px-6 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-cyan-400/80">
              <span>GII_OS // DIGITAL TWIN v2.6</span>
              <span>ENET&apos;COM SFAX</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.95, ease: 'easeInOut' }}
                className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400"
              />
            </div>
            <div className="space-y-1 pt-1 text-[11px] text-slate-400">
              <p>&gt; MOUNTING 3D_WORKSTATION... [OK]</p>
              <p>&gt; LINKING MQTT_TELEMETRY + OPENCV_NODE... [OK]</p>
              <p className="text-cyan-300">&gt; OPERATOR: RAYEN_HENTATI // READY</p>
            </div>
            <p className="pt-2 text-right text-[10px] text-slate-500">CLICK ANYWHERE TO SKIP</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
