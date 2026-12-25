import { lazy, Suspense } from 'react';
import { ArrowRight, Compass, Cpu, Send, Smartphone } from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';

const RobotHead3D = lazy(() => import('../components/RobotHead3D.jsx'));

const HIGHLIGHT_ICONS = [Smartphone, Cpu, Compass];

export default function Home({ isDark }) {
  return (
    <section className="relative mx-auto flex min-h-[calc(100vh-4.25rem)] max-w-6xl flex-col justify-center px-5 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-24 lg:pt-14">
      {/*
        Mobile-first non-overlapping hero layout:
        - Mobile (< lg): Flex column — Robot strictly on TOP, text strictly BELOW. Zero overlap at 360px.
        - Desktop (lg+): Balanced 12-column grid — Text left, Robot right.
      */}
      <div className="flex flex-col items-center gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* Interactive 3D Robot Head slot — first on mobile, right column on desktop */}
        <div className="relative flex h-[230px] w-full max-w-[300px] flex-col items-center justify-center sm:h-[300px] sm:max-w-[380px] lg:order-2 lg:col-span-5 lg:h-[460px] lg:max-w-none">
          {/* Soft blurred sky-indigo gradient halo behind the robot (no neon) */}
          <div aria-hidden="true" className="robot-halo pointer-events-none absolute inset-2 rounded-full" />
          <div className="relative h-full w-full">
            <Suspense fallback={null}>
              <RobotHead3D isDark={isDark} />
            </Suspense>
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none mt-1 rounded-full bg-white/75 px-3 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-900/6 backdrop-blur-sm dark:bg-slate-900/70 dark:text-slate-300 dark:ring-slate-700/60"
          >
            Tap robot to say hi
          </span>
        </div>

        {/* Hero Copy — strictly below robot on mobile, left column on desktop */}
        <div className="w-full max-w-xl text-center lg:order-1 lg:col-span-7 lg:max-w-none lg:text-left">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
            {PROFILE.badge}
          </div>

          <h1 className="animate-fade-up-delay-1 mt-5 text-[2.25rem] font-bold leading-[1.12] text-[#0F172A] sm:text-5xl lg:text-[3.75rem] dark:text-white">
            Hi, I&apos;m{' '}
            <span className="brand-gradient-text">{PROFILE.name}</span>
          </h1>

          <p className="animate-fade-up-delay-2 mt-4 text-[17px] font-medium leading-[1.6] text-slate-800 sm:text-xl dark:text-slate-100">
            {PROFILE.tagline}
          </p>

          <p className="animate-fade-up-delay-2 mt-4 text-[15px] leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
            {PROFILE.intro}
          </p>

          {/* CTA Buttons — magnetic hover (desktop), ripple + press (touch) */}
          <div className="animate-fade-up-delay-3 mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <InteractiveButton to="/projects" variant="primary">
              View Projects
              <ArrowRight className="h-4 w-4" />
            </InteractiveButton>

            <InteractiveButton to="/challenges" variant="secondary">
              <Send className="h-4 w-4" />
              Send a Challenge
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
    </section>
  );
}
