import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile.js';

const TELEMETRY_MODES = [
  { id: 'location', label: PROFILE.badge, hint: 'tap for runtime' },
  { id: 'stack', label: 'stack: python · gemini · groq · openrouter', hint: 'tap for runtime' },
  { id: 'runtime', label: 'runtime: termux · android · phone-first', hint: 'tap for ranking' },
  { id: 'ranking', label: 'ranking: score-based · top → low', hint: 'tap to reset' },
];

const BOOT_STEPS = ['> boot: ankit.agent', '> sync: ranking engine'];

/**
 * Interactive AI-engineer status pill in the Hero.
 * Plays a crisp, non-blocking 1.4s boot sequence on open, then lets visitors
 * tap to cycle live telemetry tags without cluttering the page.
 */
export default function AgentStatusChip() {
  const [bootStep, setBootStep] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return BOOT_STEPS.length;
    }
    return 0;
  });
  const [modeIdx, setModeIdx] = useState(0);

  useEffect(() => {
    if (bootStep >= BOOT_STEPS.length) return undefined;
    const id = setTimeout(() => setBootStep((s) => s + 1), bootStep === 0 ? 680 : 720);
    return () => clearTimeout(id);
  }, [bootStep]);

  const isReady = bootStep >= BOOT_STEPS.length;
  const active = TELEMETRY_MODES[modeIdx];

  const handleClick = () => {
    if (!isReady) {
      setBootStep(BOOT_STEPS.length);
      return;
    }
    setModeIdx((prev) => (prev + 1) % TELEMETRY_MODES.length);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Agent status: ${isReady ? active.label : BOOT_STEPS[bootStep]}. Click to cycle telemetry info.`}
      title={isReady ? active.hint : 'Initializing'}
      className="tap-press animate-fade-up inline-flex min-h-[36px] max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-indigo-200/80 bg-white/92 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs transition-colors hover:border-indigo-400 hover:bg-indigo-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] sm:whitespace-nowrap dark:border-indigo-400/25 dark:bg-slate-900/85 dark:text-sky-200 dark:hover:border-sky-400/50"
    >
      <span className="status-dot shrink-0" aria-hidden="true" />
      <span
        key={isReady ? active.id : `boot-${bootStep}`}
        className={`animate-fade-up sm:whitespace-nowrap ${!isReady || modeIdx > 0 ? 'font-mono text-[11px]' : ''}`}
      >
        {isReady ? active.label : BOOT_STEPS[bootStep]}
      </span>
    </button>
  );
}
