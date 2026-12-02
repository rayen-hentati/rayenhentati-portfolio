import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Activity,
  Award,
  Briefcase,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Copy,
  Check,
  Radio,
  Sparkles,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  EXPERIENCES,
  CERTIFICATIONS,
  type Lang,
  type StationId,
} from '../data/portfolioData';

interface StationDrawerProps {
  activeStation: StationId;
  onSelectStation: (station: StationId) => void;
  lang: Lang;
  onTriggerPulse: () => void;
}

export function StationDrawer({
  activeStation,
  onSelectStation,
  lang,
  onTriggerPulse,
}: StationDrawerProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [mqttPacket, setMqttPacket] = useState({
    rfid: 'TX-409-AUTO',
    power: '2.38 kW',
    temp: '24.6 °C',
    status: 'NOMINAL',
  });
  const [signIndex, setSignIndex] = useState(0);

  const signSamples = [
    { sign: 'PAIN / DOULEUR', en: 'PAIN DETECTED', hr: '88 bpm', spo2: '98%', iv: '72%' },
    { sign: 'BESOIN D’EAU', en: 'WATER REQUEST', hr: '74 bpm', spo2: '99%', iv: '71%' },
    { sign: 'APPEL INFIRMIER', en: 'NURSE ASSIST', hr: '81 bpm', spo2: '99%', iv: '70%' },
  ];

  const handleCopy = (value: string, field: 'email' | 'phone') => {
    navigator.clipboard?.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const simulateMqtt = () => {
    onTriggerPulse();
    const id = Math.floor(100 + Math.random() * 899);
    const kw = (1.8 + Math.random() * 1.4).toFixed(2);
    const temp = (22.5 + Math.random() * 4.5).toFixed(1);
    setMqttPacket({
      rfid: `TX-${id}-AUTO`,
      power: `${kw} kW`,
      temp: `${temp} °C`,
      status: 'MQTT_ACK_OK',
    });
  };

  const simulateSign = () => {
    onTriggerPulse();
    setSignIndex((prev) => (prev + 1) % signSamples.length);
  };

  if (activeStation === 'overview') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-4 sm:p-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-auto max-w-lg rounded-2xl border border-cyan-400/25 bg-[#070B12]/80 p-5 backdrop-blur-xl shadow-2xl shadow-cyan-950/30"
          >
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
              <span>{PROFILE.availability[lang]}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {PROFILE.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {PROFILE.title[lang]} — <span className="text-cyan-300">{PROFILE.school}</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectStation('projects')}
                className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
              >
                <span>{lang === 'fr' ? 'Explorer les Projets' : 'Explore Systems'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectStation('profile')}
                className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition cursor-pointer"
              >
                {lang === 'fr' ? 'Profil & CV' : 'Operator Profile'}
              </button>
              <button
                type="button"
                onClick={onTriggerPulse}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 font-mono text-[11px] text-amber-300 hover:bg-amber-500/20 transition cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" />
                <span>{lang === 'fr' ? 'Pulse MQTT' : 'MQTT Pulse'}</span>
              </button>
            </div>
          </motion.div>

          <div className="hidden md:block rounded-xl border border-white/10 bg-[#070B12]/70 px-3.5 py-2 font-mono text-[11px] text-slate-400 backdrop-blur-md">
            {lang === 'fr'
              ? 'Glisser pour orbiter · Cliquer un nœud 3D pour inspecter'
              : 'Drag to orbit · Click any 3D node to inspect'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.aside
        key={activeStation}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.25 }}
        className="fixed top-24 lg:top-16 right-0 bottom-0 z-20 w-full md:w-[470px] lg:w-[510px] p-3 sm:p-4 pointer-events-none"
      >
        <div className="pointer-events-auto flex h-full flex-col overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#070B12]/88 backdrop-blur-2xl shadow-2xl shadow-black/60">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Cpu className="h-4 w-4" />
              <span className="uppercase tracking-wider">
                {activeStation === 'profile' && (lang === 'fr' ? 'DOSSIER // OPÉRATEUR' : 'DOSSIER // OPERATOR')}
                {activeStation === 'projects' && (lang === 'fr' ? 'SYSTÈMES // PROJETS' : 'SYSTEMS // PROJECTS')}
                {activeStation === 'skills' && (lang === 'fr' ? 'ARCHITECTURE // BUS' : 'ARCHITECTURE // BUS')}
                {activeStation === 'experience' && (lang === 'fr' ? 'CHRONOLOGIE // PARCOURS' : 'TIMELINE // EXPERIENCE')}
                {activeStation === 'contact' && (lang === 'fr' ? 'LIAISON // CONTACT' : 'UPLINK // CONTACT')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectStation('overview')}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeStation === 'profile' && (
              <>
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/20">
                    <img
                      src="/profile.png"
                      alt="Rayen Hentati"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{PROFILE.name}</h2>
                    <p className="text-xs font-medium text-cyan-300">{PROFILE.title[lang]}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      {PROFILE.location[lang]}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 font-mono text-xs text-emerald-300">
                  {PROFILE.availability[lang]}
                </div>

                <p className="text-sm leading-relaxed text-slate-300">{PROFILE.bio[lang]}</p>

                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Award className="h-4 w-4 text-amber-400" />
                    {lang === 'fr' ? 'Certifications' : 'Certifications'}
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {CERTIFICATIONS.map((cert) => (
                      <div
                        key={cert.name}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-100">{cert.name}</p>
                          <p className="text-[11px] text-slate-400">{cert.issuer}</p>
                        </div>
                        <span className="font-mono text-[11px] text-cyan-300">{cert.year}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition"
                  >
                    <GithubIcon className="h-4 w-4" />
                    GitHub
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                    LinkedIn
                  </a>
                </div>
              </>
            )}

            {activeStation === 'projects' && (
              <div className="space-y-5">
                {PROJECTS.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-white/10 bg-slate-900/65 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-white">{proj.title}</h3>
                        <p className="text-xs text-cyan-300">{proj.subtitle[lang]}</p>
                      </div>
                      <span className="shrink-0 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {proj.period}
                      </span>
                    </div>

                    <p className="font-mono text-[11px] text-slate-400">{proj.context[lang]}</p>

                    {proj.highlight && (
                      <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        {proj.highlight[lang]}
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-slate-300">
                      {proj.description[lang]}
                    </p>

                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {proj.bullets[lang].map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Interactive Live Demo Widget for TexTrack */}
                    {proj.interactiveType === 'textrack' && (
                      <div className="rounded-lg border border-cyan-500/25 bg-[#06090f]/90 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-cyan-300 flex items-center gap-1.5">
                            <Activity className="h-3.5 w-3.5" />
                            MQTT TELEMETRY SIMULATOR
                          </span>
                          <button
                            type="button"
                            onClick={simulateMqtt}
                            className="rounded bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 font-mono text-[10px] text-cyan-200 hover:bg-cyan-500/30 transition cursor-pointer"
                          >
                            {lang === 'fr' ? 'Simuler Scan RFID' : 'Trigger RFID Pulse'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            RFID: <span className="text-cyan-300">{mqttPacket.rfid}</span>
                          </div>
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            PZEM: <span className="text-amber-300">{mqttPacket.power}</span>
                          </div>
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            DHT22: <span className="text-emerald-300">{mqttPacket.temp}</span>
                          </div>
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            STATUS: <span className="text-emerald-400">{mqttPacket.status}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Interactive Live Demo Widget for SignCare */}
                    {proj.interactiveType === 'signcare' && (
                      <div className="rounded-lg border border-emerald-500/25 bg-[#06090f]/90 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-emerald-300 flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" />
                            AI SIGN + VITALS STREAM
                          </span>
                          <button
                            type="button"
                            onClick={simulateSign}
                            className="rounded bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 font-mono text-[10px] text-emerald-200 hover:bg-emerald-500/30 transition cursor-pointer"
                          >
                            {lang === 'fr' ? 'Tester Signe IA' : 'Simulate Sign'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                          <div className="col-span-2 rounded bg-slate-900/90 px-2 py-1 text-emerald-300">
                            AI_TEXT:{' '}
                            <span className="text-white font-semibold">
                              {lang === 'fr'
                                ? signSamples[signIndex].sign
                                : signSamples[signIndex].en}
                            </span>
                          </div>
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            MAX30102:{' '}
                            <span className="text-rose-300">{signSamples[signIndex].hr}</span>
                          </div>
                          <div className="rounded bg-slate-900/90 px-2 py-1 text-slate-300">
                            FSR402 IV:{' '}
                            <span className="text-cyan-300">{signSamples[signIndex].iv}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'skills' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  {lang === 'fr'
                    ? 'Architecture matérielle, logicielle et IA maîtrisée :'
                    : 'Integrated hardware, automation, software, and AI stack:'}
                </p>
                {SKILL_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-cyan-300">{group.busCode}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{group.title[lang]}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item.name}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#06090f]/80 px-2.5 py-1 text-xs text-slate-200"
                        >
                          <span>{item.name}</span>
                          {item.tag && (
                            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                              {item.tag}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'experience' && (
              <div className="space-y-3">
                {EXPERIENCES.map((exp) => (
                  <div
                    key={exp.id}
                    className="relative rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
                          exp.type === 'work' ? 'text-amber-300' : 'text-cyan-300'
                        }`}
                      >
                        {exp.type === 'work' ? (
                          <Briefcase className="h-3 w-3" />
                        ) : (
                          <GraduationCap className="h-3 w-3" />
                        )}
                        {exp.period}
                      </span>
                      <span className="text-[11px] text-slate-400">{exp.location}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{exp.role[lang]}</h3>
                    <p className="text-xs font-medium text-slate-300">{exp.org}</p>
                    <p className="text-xs leading-relaxed text-slate-400">{exp.details[lang]}</p>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'contact' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 space-y-1">
                  <p className="font-mono text-xs font-semibold text-emerald-300">
                    {PROFILE.availability[lang]}
                  </p>
                  <p className="text-xs text-slate-300">
                    {lang === 'fr'
                      ? 'Disponible pour un stage ingénieur / technique en Robotique, IoT Industriel ou IA Appliquée.'
                      : 'Open to engineering internships in Robotics, Industrial IoT, or Applied AI.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-cyan-400" />
                      <div>
                        <p className="font-mono text-[10px] text-slate-400">EMAIL</p>
                        <a
                          href={`mailto:${PROFILE.email}`}
                          className="text-xs font-medium text-white hover:text-cyan-300"
                        >
                          {PROFILE.email}
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PROFILE.email, 'email')}
                      className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Copy email"
                    >
                      {copiedField === 'email' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-amber-400" />
                      <div>
                        <p className="font-mono text-[10px] text-slate-400">
                          {lang === 'fr' ? 'TÉLÉPHONE' : 'PHONE'}
                        </p>
                        <a
                          href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                          className="text-xs font-medium text-white hover:text-amber-300"
                        >
                          {PROFILE.phone}
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PROFILE.phone, 'phone')}
                      className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Copy phone"
                    >
                      {copiedField === 'phone' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                    LinkedIn
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
                  >
                    <GithubIcon className="h-4 w-4" />
                    GitHub
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
