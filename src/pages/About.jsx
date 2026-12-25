import {
  ArrowRight,
  BookOpen,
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

export default function About() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      {/* Header */}
      <div className="max-w-3xl">
        <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
          <MapPin className="h-3.5 w-3.5" />
          {PROFILE.location} • BCA 1st Year
        </div>

        <h1 className="animate-fade-up-delay-1 mt-5 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
          About <span className="brand-gradient-text">{PROFILE.name}</span>
        </h1>

        <p className="animate-fade-up-delay-2 mt-4 text-base leading-[1.78] text-slate-600 sm:text-lg dark:text-slate-300">
          {PROFILE.intro}
        </p>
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

      {/* Skills — strictly separated into "Using" and "Currently learning" */}
      <div className="mt-16 lg:mt-20">
        <Reveal>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
            <Sparkles className="h-4 w-4" />
            Skills
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
            What I Use vs. What I&apos;m Learning
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:gap-6">
          {/* Using */}
          <Reveal delay={60}>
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

              <ul className="mt-6 space-y-4">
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
          </Reveal>

          {/* Currently learning */}
          <Reveal delay={140}>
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

              <ul className="mt-6 space-y-4">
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
          </Reveal>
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

      {/* Self-directed Learning Roadmap (2026–2029) */}
      <div className="mt-16 lg:mt-20">
        <Reveal>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
            <Compass className="h-4 w-4" />
            Roadmap ({PROFILE.roadmapSpan})
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
            Self-Directed AI Engineering Path
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-5 md:grid-cols-3 lg:gap-6">
          {PROFILE.roadmap.map((step, idx) => (
            <Reveal key={step.phase} delay={idx * 100}>
              <TiltCard className="h-full p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-sky-300">
                    {step.phase}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {step.status}
                  </span>
                </div>
                <h3 className="mt-3.5 text-lg font-semibold text-[#0F172A] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.68] text-slate-600 dark:text-slate-300">
                  {step.detail}
                </p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Clean CTA footer */}
      <Reveal delay={80} className="mt-14 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <InteractiveButton to="/projects" variant="primary">
          Explore Projects
          <ArrowRight className="h-4 w-4" />
        </InteractiveButton>
        <InteractiveButton to="/challenges" variant="secondary">
          Send a Challenge
        </InteractiveButton>
      </Reveal>
    </section>
  );
}
