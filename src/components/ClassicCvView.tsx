import { Printer, Mail, Phone, MapPin, Award, Users } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  EXPERIENCES,
  CERTIFICATIONS,
  CLUBS,
  ROBOTICS_COMPETITIONS,
  type Lang,
} from '../data/portfolioData';

export function ClassicCvView({ lang }: { lang: Lang }) {
  return (
    <div className="relative z-20 min-h-screen bg-[#06090f] pt-24 pb-16 px-4 sm:px-6 text-slate-200 print:bg-white print:text-slate-900 print:pt-4">
      <div className="mx-auto max-w-4xl space-y-8 rounded-2xl border border-white/10 bg-[#0b101b]/90 p-6 sm:p-10 shadow-2xl print:border-none print:bg-white print:shadow-none print:p-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/10 pb-6 print:border-slate-200">
          <div className="flex items-center gap-4">
            <img
              src="/profile.png"
              alt="Rayen Hentati"
              className="h-20 w-20 rounded-xl object-cover border-2 border-cyan-400/50 print:border-slate-300"
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white print:text-slate-900">
                {PROFILE.name}
              </h1>
              <p className="text-sm font-medium text-cyan-300 print:text-cyan-700">
                {PROFILE.title[lang]} — {PROFILE.school}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 print:text-slate-600">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {PROFILE.location[lang]}
                </span>
                <a href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`} className="flex items-center gap-1 hover:text-white">
                  <Phone className="h-3.5 w-3.5" /> {PROFILE.phone}
                </a>
                <a href={`mailto:${PROFILE.email}`} className="flex items-center gap-1 hover:text-white">
                  <Mail className="h-3.5 w-3.5" /> {PROFILE.email}
                </a>
              </div>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white"
              title="LinkedIn"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white"
              title="GitHub"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{lang === 'fr' ? 'Imprimer / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* Summary */}
        <section className="space-y-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700">
            {lang === 'fr' ? 'Profil' : 'Profile'}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 print:text-slate-700">
            {PROFILE.bio[lang]}
          </p>
        </section>

        {/* Projects */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700">
            {lang === 'fr' ? 'Projets Clés' : 'Key Projects'}
          </h2>
          <div className="grid gap-4">
            {PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-white/10 bg-slate-900/50 p-4 print:border-slate-200 print:bg-slate-50"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-white print:text-slate-900">
                    {proj.title} —{' '}
                    <span className="font-normal text-cyan-300 print:text-cyan-700">
                      {proj.subtitle[lang]}
                    </span>
                  </h3>
                  <span className="font-mono text-xs text-slate-400">{proj.period}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{proj.context[lang]}</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-300 print:text-slate-700">
                  {proj.bullets[lang].map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {proj.stack.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300 print:border-slate-300 print:text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="space-y-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700">
            {lang === 'fr' ? 'Compétences Techniques' : 'Technical Skills'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {SKILL_GROUPS.map((g) => (
              <div
                key={g.id}
                className="rounded-xl border border-white/10 bg-slate-900/40 p-3.5 print:border-slate-200 print:bg-slate-50"
              >
                <h3 className="text-xs font-bold text-white print:text-slate-900">
                  {g.title[lang]}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 print:text-slate-700">
                  {g.items.map((i) => i.name).join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience & Education */}
        <section className="space-y-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700">
            {lang === 'fr' ? 'Expériences & Formation' : 'Experience & Education'}
          </h2>
          <div className="space-y-2.5">
            {EXPERIENCES.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-white/5 pb-2.5 print:border-slate-200"
              >
                <div>
                  <p className="text-sm font-semibold text-white print:text-slate-900">
                    {exp.role[lang]}
                  </p>
                  <p className="text-xs text-slate-400 print:text-slate-600">
                    {exp.org} · {exp.location}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-cyan-300 print:text-cyan-700">
                  {exp.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section className="space-y-2.5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Certifications' : 'Certifications'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {CERTIFICATIONS.map((c) => (
              <div
                key={c.name}
                className="flex justify-between rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2 print:border-slate-200"
              >
                <span className="font-medium text-slate-200 print:text-slate-800">
                  {c.name} ({c.issuer})
                </span>
                <span className="font-mono text-slate-400">{c.year}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Clubs & Engagement */}
        <section className="space-y-2.5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400 print:text-cyan-700 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Clubs & Compétitions de Robotique' : 'Clubs & Robotics Competitions'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {CLUBS.map((club) => (
              <a
                key={club.id}
                href={club.url}
                target="_blank"
                rel="noreferrer"
                className="flex justify-between rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2 hover:border-cyan-400/40 print:border-slate-200"
              >
                <span className="font-medium text-slate-200 print:text-slate-800">{club.name}</span>
                <span className="font-mono text-amber-300 print:text-amber-700">{club.role[lang]}</span>
              </a>
            ))}
          </div>
          <div className="grid gap-1.5 text-xs pt-1">
            {ROBOTICS_COMPETITIONS.map((comp) => (
              <div
                key={comp.id}
                className="flex justify-between rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2 print:border-slate-200"
              >
                <span className="font-medium text-slate-200 print:text-slate-800">
                  {typeof comp.title === 'string' ? comp.title : comp.title[lang]} —{' '}
                  <span className="text-slate-400 print:text-slate-600">
                    {typeof comp.org === 'string' ? comp.org : comp.org[lang]}
                  </span>
                </span>
                <span className="font-mono text-cyan-300 print:text-cyan-700">{comp.role[lang]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
