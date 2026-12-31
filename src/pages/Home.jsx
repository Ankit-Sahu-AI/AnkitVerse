import { lazy, Suspense } from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  Layers,
  Mail,
  Smartphone,
  Terminal,
  Workflow,
} from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import NeuralAmbient from '../components/NeuralAmbient.jsx';
import AgentStatusChip from '../components/AgentStatusChip.jsx';
import FeaturedProjectSlider from '../components/FeaturedProjectSlider.jsx';
import TermuxPocketLab from '../components/TermuxPocketLab.jsx';

const RobotHead3D = lazy(() => import('../components/RobotHead3D.jsx'));

function HeroOrbPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="relative flex h-48 w-48 items-center justify-center rounded-[46%] border border-white/80 bg-gradient-to-br from-white via-sky-50 to-indigo-50 shadow-xl shadow-indigo-200/35 sm:h-64 sm:w-64 dark:border-slate-700/70 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950/60">
        <div className="flex h-20 w-36 items-center justify-center gap-5 rounded-[40%] bg-slate-900/95 shadow-inner dark:bg-slate-950">
          <span className="h-6 w-3.5 rounded-full bg-sky-300" />
          <span className="h-6 w-3.5 rounded-full bg-sky-300" />
        </div>
      </div>
    </div>
  );
}

const HIGHLIGHT_ICONS = [Smartphone, Cpu, Compass];

export default function Home({ isDark }) {
  return (
    <section className="relative mx-auto flex min-h-[calc(100dvh-4.25rem)] max-w-6xl flex-col justify-center px-5 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-24 lg:pt-14">
      <div aria-hidden="true" className="hero-dot-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px]" />
      <NeuralAmbient isDark={isDark} />

      {/*
        Mobile-first non-overlapping hero layout:
        - Mobile (< lg): Flex column — Robot strictly on TOP, text strictly BELOW. Zero overlap at 360px.
        - Desktop (lg+): Balanced 12-column grid — Text left, Robot right.
      */}
      <div className="flex flex-col items-center gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* Interactive 3D Robot Head slot — first on mobile, right column on desktop */}
        <div className="relative flex h-[230px] w-full max-w-[300px] flex-col items-center justify-center sm:h-[300px] sm:max-w-[380px] lg:order-2 lg:col-span-5 lg:h-[460px] lg:max-w-none">
          <div aria-hidden="true" className="robot-halo pointer-events-none absolute inset-2 rounded-full" />
          <div className="relative h-full w-full">
            <ErrorBoundary fallback={<HeroOrbPlaceholder />}>
              <Suspense fallback={<HeroOrbPlaceholder />}>
                <RobotHead3D isDark={isDark} />
              </Suspense>
            </ErrorBoundary>
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none mt-1 whitespace-nowrap rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-900/6 backdrop-blur-sm dark:bg-slate-900/75 dark:text-slate-300 dark:ring-slate-700/60"
          >
            Tap robot to say hi
          </span>
        </div>

        {/* Hero Copy — strictly below robot on mobile, left column on desktop */}
        <div className="w-full max-w-xl text-center lg:order-1 lg:col-span-7 lg:max-w-none lg:text-left">
          <AgentStatusChip />

          <h1 className="animate-fade-up-delay-1 mt-5 text-[2.1rem] font-bold leading-[1.12] text-[#0F172A] sm:text-5xl lg:text-[3.4rem] dark:text-white">
            Building <span className="brand-gradient-text">AI Agents</span> &amp; Python Tools from Android
          </h1>

          <p className="animate-fade-up-delay-2 mt-4 text-[17px] font-medium leading-[1.6] text-slate-800 sm:text-xl dark:text-slate-100">
            {PROFILE.tagline}
          </p>

          <p className="animate-fade-up-delay-2 mt-3 text-[15px] leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
            {PROFILE.intro}
          </p>

          {/* CTA Buttons — recruiter-focused */}
          <div className="animate-fade-up-delay-3 mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <InteractiveButton to="/projects" variant="primary" className="group">
              Explore Projects
              <ArrowRight className="arrow-glide h-4 w-4" />
            </InteractiveButton>

            <InteractiveButton to="/contact" variant="secondary">
              <Mail className="h-4 w-4" />
              Get in Touch
            </InteractiveButton>
          </div>
        </div>
      </div>

      {/* Verified highlight cards — gentle 3D tilt, scale 1.03, soft indigo glow, staggered scroll reveal */}
      <div className="mt-16 grid gap-5 sm:grid-cols-3 lg:mt-24 lg:gap-6">
        {PROFILE.homeHighlights.map((item, idx) => {
          const Icon = HIGHLIGHT_ICONS[idx] || Compass;
          return (
            <Reveal key={item.title} delay={idx * 90}>
              <TiltCard className="h-full p-6 sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-[15px] leading-[1.65] text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>

      {/* Flagship Builds Bento Spotlight */}
      <div className="mt-20 lg:mt-24">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
                <Layers className="h-4 w-4" />
                Flagship Builds
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
                Featured Engineering Builds
              </h2>
            </div>
            <InteractiveButton to="/projects" variant="secondary" className="group min-h-[44px] self-start px-5 py-2 text-sm sm:self-auto">
              All Repositories
              <ArrowRight className="arrow-glide h-4 w-4" />
            </InteractiveButton>
          </div>
        </Reveal>

        <Reveal delay={40} className="mt-7">
          <FeaturedProjectSlider />
        </Reveal>
      </div>

      {/* Interactive Termux Pocket Lab Terminal */}
      <div className="mt-20 lg:mt-24">
        <Reveal>
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
              <Terminal className="h-4 w-4" />
              Interactive Shell
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
              Termux Pocket Lab
            </h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-slate-600 dark:text-slate-300">
              Try a simulated slice of my Android Termux workflow. Tap any command chip or type your
              own to explore projects, Kaiser AI architecture, tech stack, and my 2026–2029 roadmap.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80} className="mt-6">
          <TermuxPocketLab />
        </Reveal>
      </div>

      {/* 4-Step Phone-First Workflow Strip */}
      <div className="mt-20 lg:mt-24">
        <Reveal>
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-sky-300">
              <Workflow className="h-4 w-4" />
              How I Ship
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
              Phone-First Workflow
            </h2>
          </div>
        </Reveal>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {PROFILE.workflowSteps.map((item, idx) => (
            <Reveal key={item.step} delay={idx * 75}>
              <TiltCard className="h-full p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}
                    className="brand-gradient-text text-xl font-bold"
                  >
                    {item.step}
                  </span>
                  {idx < PROFILE.workflowSteps.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden h-4 w-4 text-slate-300 lg:block dark:text-slate-600"
                    />
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#0F172A] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.65] text-slate-600 dark:text-slate-300">
                  {item.detail}
                </p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
