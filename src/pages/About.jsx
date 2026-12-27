import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  GraduationCap,
  MapPin,
  Smartphone,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';
import BrandMark from '../components/BrandMark.jsx';

const SKILL_MODES = [
  { id: 'both', label: 'Both' },
  { id: 'using', label: 'Using' },
  { id: 'learning', label: 'Learning' },
];

export default function About() {
  const [skillMode, setSkillMode] = useState('both');
  const [openPhases, setOpenPhases] = useState(() => new Set([PROFILE.roadmap[0]?.phase]));

  const allExpanded = openPhases.size === PROFILE.roadmap.length;

  const toggleAllPhases = () => {
    if (allExpanded) {
      setOpenPhases(new Set());
    } else {
      setOpenPhases(new Set(PROFILE.roadmap.map((p) => p.phase)));
    }
  };

  const handlePhaseToggle = (phase, isOpen) => {
    setOpenPhases((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(phase);
      else next.delete(phase);
      return next;
    });
  };

  const showUsing = skillMode === 'both' || skillMode === 'using';
  const showLearning = skillMode === 'both' || skillMode === 'learning';

  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      {/* Header with circular BrandMark avatar */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
        <div className="animate-fade-up shrink-0">
          <BrandMark
            size="xl"
            alt={`${PROFILE.name} — ${PROFILE.brand}`}
            className="ring-2 ring-indigo-500/20 shadow-lg shadow-indigo-500/10 dark:ring-sky-400/25"
          />
        </div>
        <div className="max-w-3xl">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
            <MapPin className="h-3.5 w-3.5" />
            {PROFILE.location} • BCA 1st Year
          </div>

          <h1 className="animate-fade-up-delay-1 mt-4 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
            About <span className="brand-gradient-text">{PROFILE.name}</span>
          </h1>

          <p className="animate-fade-up-delay-2 mt-3 text-base leading-[1.78] text-slate-600 sm:text-lg dark:text-slate-300">
            {PROFILE.intro}
          </p>
        </div>
      </div>

      {/* Story + Goal cards */}
      <div className="mt-10 grid gap-5 md:grid-cols-12 lg:mt-12 lg:gap-6">
        <Reveal delay={40} className="md:col-span-7">
          <TiltCard className="h-full p-6 sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <Smartphone className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-[#0F172A] dark:text-white">
              Building Phone-First, One Step at a Time
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.75] text-slate-600 dark:text-slate-300">
              I focus on honest, steady progress — writing Python scripts and CLI workflows directly
              from my Android phone using Termux and Pydroid 3 while keeping my academic foundation
              strong in BCA. No shortcuts, no hype — just consistent building and learning every day.
            </p>
          </TiltCard>
        </Reveal>

        <Reveal delay={120} className="md:col-span-5">
          <TiltCard className="h-full p-6 sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/20 to-indigo-500/12 text-[#4F46E5] dark:from-sky-400/20 dark:to-indigo-400/20 dark:text-[#7DD3FC]">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-[#0F172A] dark:text-white">
              {PROFILE.goalTitle}
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.75] text-slate-600 dark:text-slate-300">
              {PROFILE.goal}
            </p>
          </TiltCard>
        </Reveal>
      </div>

      {/* Skills — instant Both / Using / Learning toggle (NO Reveal remount delay) */}
      <div className="mt-16 lg:mt-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
              <Sparkles className="h-4 w-4" />
              Skills
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
              What I Use vs. What I&apos;m Learning
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills view"
            className="inline-flex self-start rounded-full border border-slate-900/8 bg-white/85 p-1 backdrop-blur-md sm:self-auto dark:border-slate-700/60 dark:bg-slate-900/75"
          >
            {SKILL_MODES.map((mode) => {
              const active = skillMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSkillMode(mode.id)}
                  className={`tap-press min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs dark:bg-indigo-500'
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rendered directly without Reveal so switching is instant */}
        <div className={`mt-7 grid gap-5 lg:gap-6 ${skillMode === 'both' ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
          {showUsing && (
            <TiltCard className="h-full p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/12 text-[#4F46E5] dark:bg-indigo-400/20 dark:text-indigo-200">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#0F172A] dark:text-white">Using</h3>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Tools &amp; foundations I actively work with
                  </p>
                </div>
              </div>

              <ul className={`mt-6 grid gap-4 ${skillMode === 'using' ? 'sm:grid-cols-3' : ''}`}>
                {PROFILE.skillsUsing.map((skill) => (
                  <li
                    key={skill.name}
                    className="rounded-2xl border border-slate-900/6 bg-white/70 p-4 dark:border-slate-700/50 dark:bg-slate-900/55"
                  >
                    <p className="font-semibold text-[#0F172A] dark:text-white">{skill.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {skill.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </TiltCard>
          )}

          {showLearning && (
            <TiltCard className="h-full p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400/18 text-[#0369A1] dark:bg-sky-400/20 dark:text-sky-200">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#0F172A] dark:text-white">
                    Currently learning
                  </h3>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Core concepts I am actively studying next
                  </p>
                </div>
              </div>

              <ul className={`mt-6 grid gap-4 ${skillMode === 'learning' ? 'sm:grid-cols-3' : ''}`}>
                {PROFILE.skillsLearning.map((skill) => (
                  <li
                    key={skill.name}
                    className="rounded-2xl border border-slate-900/6 bg-white/70 p-4 dark:border-slate-700/50 dark:bg-slate-900/55"
                  >
                    <p className="font-semibold text-[#0F172A] dark:text-white">{skill.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {skill.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </TiltCard>
          )}
        </div>
      </div>

      {/* Education — strictly NO percentage shown */}
      <div className="mt-16 lg:mt-20">
        <Reveal>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
            <GraduationCap className="h-4 w-4" />
            Education
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
            Academic Background
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:gap-6">
          {PROFILE.education.map((item, idx) => (
            <Reveal key={item.degree} delay={idx * 90}>
              <TiltCard className="h-full p-6 sm:p-7">
                <span className="inline-block rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-[#3730A3] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-sky-200">
                  {item.period}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">
                  {item.degree}
                </h3>
                <p className="mt-1.5 text-[15px] text-slate-600 dark:text-slate-300">
                  {item.institution}
                </p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Expandable 2026–2029 Roadmap Track using native <details> accordions */}
      <section id="roadmap-track" aria-labelledby="roadmap-heading" className="mt-16 scroll-mt-24 lg:mt-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
              <Compass className="h-4 w-4" />
              Roadmap ({PROFILE.roadmapSpan})
            </div>
            <h2
              id="roadmap-heading"
              className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white"
            >
              Self-Directed AI Engineering Path
            </h2>
          </div>

          <button
            type="button"
            aria-expanded={allExpanded}
            onClick={toggleAllPhases}
            className="tap-press inline-flex min-h-[40px] cursor-pointer items-center self-start rounded-full border border-slate-900/10 bg-white/85 px-4 text-xs font-semibold text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] sm:self-auto dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        </div>

        <div className="relative mt-7 space-y-4">
          {PROFILE.roadmap.map((step) => {
            const isOpen = openPhases.has(step.phase);
            const isCurrent = step.status === 'In Progress';
            return (
              <details
                key={step.phase}
                open={isOpen}
                onToggle={(e) => handlePhaseToggle(step.phase, e.currentTarget.open)}
                className="roadmap-item glass-card overflow-hidden transition-colors hover:border-indigo-300/60 dark:hover:border-sky-400/35"
              >
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F46E5] sm:px-7">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isCurrent
                          ? 'bg-indigo-500/12 dark:bg-indigo-500/20'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                      aria-hidden="true"
                    >
                      {isCurrent ? (
                        <span className="status-dot" />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4F46E5] dark:text-sky-300">
                        {step.phase}
                      </span>
                      <span className="mt-0.5 block text-lg font-semibold text-[#0F172A] dark:text-white">
                        {step.title}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        isCurrent
                          ? 'bg-indigo-50 text-[#3730A3] ring-1 ring-indigo-500/16 dark:bg-indigo-500/20 dark:text-sky-200 dark:ring-sky-400/25'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {step.status}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="roadmap-chevron h-5 w-5 text-slate-500 dark:text-slate-400"
                    />
                  </div>
                </summary>

                <div className="border-t border-slate-900/6 px-6 pb-6 pt-4 sm:px-7 dark:border-slate-700/50">
                  <p className="text-[15px] leading-[1.72] text-slate-600 dark:text-slate-300">
                    {step.detail}
                  </p>
                  {step.milestones?.length > 0 && (
                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {step.milestones.map((milestone) => (
                        <li
                          key={milestone}
                          className="flex items-start gap-2 rounded-2xl border border-slate-900/6 bg-white/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 dark:border-slate-700/50 dark:bg-slate-900/55 dark:text-slate-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5] dark:text-[#38BDF8]" />
                          <span>{milestone}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* Clean CTA footer */}
      <Reveal delay={80} className="mt-14 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <InteractiveButton to="/projects" variant="primary" className="group">
          Explore Projects
          <ArrowRight className="arrow-glide h-4 w-4" />
        </InteractiveButton>
        <InteractiveButton to="/challenges" variant="secondary">
          Send a Challenge
        </InteractiveButton>
      </Reveal>
    </section>
  );
}
