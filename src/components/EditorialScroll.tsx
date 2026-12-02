import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Mail,
  Phone,
  Sparkles,
  Activity,
  ExternalLink,
  Users,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  EXPERIENCES,
  CLUBS,
  ROBOTICS_COMPETITIONS,
  type Lang,
} from '../data/portfolioData';

interface EditorialScrollProps {
  lang: Lang;
  activeChapter: number;
  onJumpToChapter: (idx: number) => void;
  onTriggerPulse: () => void;
  onTriggerSignPulse: () => void;
}

export function EditorialScroll({
  lang,
  activeChapter,
  onJumpToChapter,
  onTriggerPulse,
  onTriggerSignPulse,
}: EditorialScrollProps) {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [mqttTick, setMqttTick] = useState(0);
  const [signIdx, setSignIdx] = useState(0);

  const textrack = PROJECTS[0];
  const signcare = PROJECTS[1];

  const signSamples = [
    { fr: 'DOULEUR DÉTECTÉE', en: 'PAIN DETECTED', hr: '88 bpm', iv: '72%' },
    { fr: 'BESOIN D’EAU', en: 'WATER REQUEST', hr: '74 bpm', iv: '71%' },
    { fr: 'APPEL INFIRMIER', en: 'NURSE ASSIST', hr: '81 bpm', iv: '70%' },
  ];

  const handleCopy = (val: string, field: 'email' | 'phone') => {
    navigator.clipboard?.writeText(val);
    setCopied(field);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="relative z-10 pointer-events-none">
      {/* Right-Edge SCADA Scroll Tick Rail */}
      <div className="pointer-events-auto fixed right-4 sm:right-7 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-2.5">
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const isActive = activeChapter === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onJumpToChapter(idx)}
              aria-label={`Jump to chapter ${idx + 1}`}
              className="group py-1 cursor-pointer"
            >
              <div
                className={`h-[2px] rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-cyan-400 shadow-sm shadow-cyan-400/60'
                    : 'w-3 bg-slate-500/40 group-hover:w-5 group-hover:bg-cyan-300/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Chapter 0 (0.00): Clean Unobstructed Engineering Bureau + Bottom Glassy Marquee */}
      <section
        id="chapter-0"
        className="relative h-screen flex flex-col justify-end px-4 sm:px-8 pb-5"
      >
        <div className="pointer-events-auto glass-pill w-full overflow-hidden rounded-full py-2.5">
          <div className="animate-marquee items-center gap-10 font-mono text-[11px] font-semibold tracking-widest text-slate-200">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-10 px-4">
                <span className="text-[10px] font-bold tracking-[0.18em] text-cyan-400 uppercase">
                  {lang === 'fr' ? 'EXPÉRIENCES & CERTIFS :' : 'EXPERIENCE & CERTS :'}
                </span>
                <span>AIRBUS</span>
                <span className="text-amber-400">•</span>
                <span>LA POSTE TUNIS</span>
                <span className="text-amber-400">•</span>
                <span>FRACAMA SARL</span>
                <span className="text-amber-400">•</span>
                <span>NVIDIA DEEP LEARNING</span>
                <span className="text-amber-400">•</span>
                <span>SOLIDWORKS CSWA</span>
                <span className="text-amber-400">•</span>
                <span>IEEE ENET&apos;COM</span>
                <span className="text-amber-400">•</span>
                <span>ROBOTEK ISET RADÈS</span>
                <span className="text-amber-400">•</span>
                <span>FTR ROBOTBATTLE</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 2: Full-Screen CRT Terminal View (NO card blocking the CRT — DigitalPanda Exact!) */}
      <section
        id="chapter-1"
        className="h-screen flex items-end justify-start px-4 sm:px-10 lg:px-16 pb-5"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="pointer-events-auto glass-pill inline-flex items-center gap-3 rounded-2xl px-4 py-2"
        >
          <span className="font-mono text-[11px] font-bold text-cyan-300">
            TERMINAL // {textrack.title.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => {
              onTriggerPulse();
              setMqttTick((t) => t + 1);
            }}
            className="rounded-full bg-cyan-400 px-3 py-1 font-mono text-[10px] font-bold text-slate-950 hover:bg-cyan-300 transition cursor-pointer"
          >
            {lang === 'fr' ? `SCAN RFID (TX-${409 + mqttTick})` : `PING MQTT (TX-${409 + mqttTick})`}
          </button>
        </motion.div>
      </section>

      {/* Chapter 2 (0.40): DEDICATED FLAGSHIP PFE SECTION — TexTrack */}
      <section
        id="chapter-2"
        className="h-screen flex items-center px-4 sm:px-10 lg:px-16 pt-14 pb-4"
      >
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-auto glass-panel max-w-xl max-h-[calc(100vh-88px)] overflow-y-auto space-y-3 rounded-3xl p-5 sm:p-6 border border-cyan-400/30"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-300">
              {lang === 'fr' ? 'PFE · PROJET DE FIN D’ÉTUDES' : 'CAPSTONE PFE · FINAL-YEAR PROJECT'}
            </span>
            <span className="font-mono text-xs text-slate-300">{textrack.period}</span>
          </div>

          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">{textrack.title}</h2>
            <p className="mt-1 text-sm font-semibold text-cyan-300">{textrack.subtitle[lang]}</p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">{textrack.context[lang]}</p>
          </div>

          <p className="text-sm leading-relaxed text-slate-200">{textrack.description[lang]}</p>

          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            {textrack.bullets[lang].map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {/* Interactive PFE MQTT & RFID Telemetry Simulator */}
          <div className="rounded-xl border border-cyan-500/30 bg-[#06090f]/90 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-300">
                <Activity className="h-3.5 w-3.5" />
                TEXTRACK MQTT LIVE TELEMETRY
              </span>
              <button
                type="button"
                onClick={() => {
                  onTriggerPulse();
                  setMqttTick((t) => t + 1);
                }}
                className="rounded-lg bg-cyan-400 px-3 py-1 font-mono text-[10px] font-bold text-slate-950 hover:bg-cyan-300 transition cursor-pointer"
              >
                {lang === 'fr' ? 'Simuler Scan RFID' : 'Trigger RFID Pulse'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[10px]">
              <div className="rounded bg-slate-900 px-2.5 py-1.5 text-cyan-300">
                RFID: TX-{409 + mqttTick}
              </div>
              <div className="rounded bg-slate-900 px-2.5 py-1.5 text-amber-300">
                PZEM: {(2.3 + (mqttTick % 4) * 0.2).toFixed(1)} kW
              </div>
              <div className="rounded bg-slate-900 px-2.5 py-1.5 text-emerald-300">
                DHT22: {(24.4 + (mqttTick % 3) * 0.4).toFixed(1)} °C
              </div>
              <div className="rounded bg-slate-900 px-2.5 py-1.5 text-emerald-400">
                MQTT_ACK
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {textrack.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Chapter 3 (0.60): DEDICATED SIGNCARE AI SECTION */}
      <section
        id="chapter-3"
        className="h-screen flex items-center px-4 sm:px-10 lg:px-16 pt-14 pb-4"
      >
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-auto glass-panel max-w-lg max-h-[calc(100vh-88px)] overflow-y-auto space-y-3.5 rounded-3xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300">
              NODE_03 // APPLIED AI &amp; HEALTH IOT
            </span>
            <span className="font-mono text-xs text-slate-400">{signcare.period}</span>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-white">{signcare.title}</h2>
            <p className="mt-1 text-xs font-medium text-emerald-300">{signcare.subtitle[lang]}</p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">{signcare.context[lang]}</p>
          </div>

          {signcare.highlight && (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {signcare.highlight[lang]}
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-300">{signcare.description[lang]}</p>

          <ul className="space-y-1.5 text-xs text-slate-300">
            {signcare.bullets[lang].map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-emerald-500/25 bg-[#06090f]/90 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-emerald-300 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5" />
                AI SIGN + VITALS STREAM
              </span>
              <button
                type="button"
                onClick={() => {
                  onTriggerSignPulse();
                  setSignIdx((i) => (i + 1) % signSamples.length);
                }}
                className="rounded bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 font-mono text-[10px] text-emerald-200 hover:bg-emerald-500/30 transition cursor-pointer"
              >
                {lang === 'fr' ? 'Tester Signe IA' : 'Simulate Sign'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              <div className="col-span-3 rounded bg-slate-900 px-2 py-1 text-white">
                AI_OUT: {lang === 'fr' ? signSamples[signIdx].fr : signSamples[signIdx].en}
              </div>
              <div className="rounded bg-slate-900 px-2 py-1 text-rose-300">
                HR: {signSamples[signIdx].hr}
              </div>
              <div className="rounded bg-slate-900 px-2 py-1 text-cyan-300">
                IV: {signSamples[signIdx].iv}
              </div>
              <div className="rounded bg-slate-900 px-2 py-1 text-emerald-300">VERCEL_OK</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {signcare.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Chapter 4 (0.80): Robotics & Stack Architecture */}
      <section
        id="chapter-4"
        className="h-screen flex items-center px-4 sm:px-10 lg:px-16 pt-14 pb-4"
      >
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-auto glass-panel max-w-xl max-h-[calc(100vh-88px)] overflow-y-auto space-y-3.5 rounded-3xl p-5 sm:p-6"
        >
          <span className="inline-block rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] text-amber-300">
            NODE_04 // ROBOTICS &amp; SYSTEM ARCHITECTURE
          </span>
          <h2 className="text-2xl font-bold text-white">
            {lang === 'fr'
              ? 'Automatisme, Robotique & IA Embarquée'
              : 'Automation, Robotics & Embedded AI'}
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="rounded-xl border border-white/10 bg-slate-900/65 p-3.5 space-y-2"
              >
                <p className="font-mono text-[10px] text-cyan-300">{group.busCode}</p>
                <h3 className="text-xs font-bold text-white">{group.title[lang]}</h3>
                <div className="flex flex-wrap gap-1">
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      className="rounded border border-white/10 bg-[#06090f]/80 px-2 py-0.5 text-[11px] text-slate-200"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Chapter 5 (1.00): Timeline, Clubs & Contact Uplink */}
      <section
        id="chapter-5"
        className="h-screen flex items-center px-4 sm:px-10 lg:px-16 pt-14 pb-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-auto glass-panel max-w-xl max-h-[calc(100vh-88px)] overflow-y-auto space-y-3 rounded-3xl p-5 sm:p-6"
        >
          <span className="inline-block rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
            NODE_05 // TIMELINE &amp; UPLINK
          </span>

          <div className="space-y-1.5">
            {EXPERIENCES.slice(0, 5).map((exp) => (
              <div
                key={exp.id}
                className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-1.5"
              >
                <div>
                  <p className="text-xs font-bold text-white leading-tight">{exp.role[lang]}</p>
                  <p className="text-[10px] text-slate-400">
                    {exp.org} · {exp.location}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-cyan-300">{exp.period}</span>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCopy(PROFILE.email, 'email')}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/75 px-3 py-2 text-left text-white hover:border-cyan-400/40 transition cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Mail className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                <span className="truncate text-[11px]">{PROFILE.email}</span>
              </div>
              {copied === 'email' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy(PROFILE.phone, 'phone')}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/75 px-3 py-2 text-left text-white hover:border-amber-400/40 transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="text-[11px]">{PROFILE.phone}</span>
              </div>
              {copied === 'phone' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              )}
            </button>
          </div>

          {/* Robotics Competitions (Organizer & Competitor) */}
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              {lang === 'fr' ? 'Compétitions de Robotique' : 'Robotics Competitions'}
            </p>
            <div className="grid gap-1">
              {ROBOTICS_COMPETITIONS.map((comp) => (
                <div
                  key={comp.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/55 px-2.5 py-1.5 text-xs"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-white leading-tight">
                      {typeof comp.title === 'string' ? comp.title : comp.title[lang]}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {typeof comp.org === 'string' ? comp.org : comp.org[lang]}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                    {comp.role[lang]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Clubs & Community */}
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <Users className="h-3 w-3 text-amber-400" />
              {lang === 'fr' ? 'Clubs & Engagement' : 'Clubs & Communities'}
            </p>
            <div className="grid sm:grid-cols-2 gap-1.5">
              {CLUBS.map((club) => (
                <a
                  key={club.id}
                  href={club.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-100 hover:bg-amber-500/20 transition"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-white leading-tight">{club.name}</p>
                    <p className="text-[10px] text-amber-300">{club.role[lang]}</p>
                  </div>
                  <ExternalLink className="h-3 w-3 shrink-0 text-amber-300" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-0.5">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
            >
              <LinkedinIcon className="h-3.5 w-3.5" />
              LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
