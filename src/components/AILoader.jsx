import { useEffect, useState } from 'react';

const AGENT_PHASES = [
  { id: 'plan', label: 'plan', status: 'routing module...' },
  { id: 'act', label: 'act', status: 'hydrating view...' },
  { id: 'observe', label: 'observe', status: 'syncing nodes...' },
];

/**
 * Interactive AI Engineering route loader echoing an autonomous agent's
 * Plan -> Act -> Observe neural loop in AnkitVerse's Calm Intelligence palette.
 * - Pure inline SVG + CSS transforms (zero extra dependencies)
 * - Click/tap to cycle the active node & status label
 * - Respects prefers-reduced-motion
 */
export default function AILoader() {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return undefined;
    const id = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % AGENT_PHASES.length);
    }, 900);
    return () => clearInterval(id);
  }, []);

  const active = AGENT_PHASES[phaseIdx];

  const handleCycle = () => {
    setPhaseIdx((prev) => (prev + 1) % AGENT_PHASES.length);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
      <button
        type="button"
        onClick={handleCycle}
        aria-label={`AI module loader: ${active.label} — ${active.status}. Tap to cycle node.`}
        title="Tap to cycle agent step"
        className="tap-press group relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-[24px] border border-indigo-200/75 bg-white/88 shadow-lg shadow-indigo-500/10 backdrop-blur-md transition-colors hover:border-indigo-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-indigo-400/25 dark:bg-slate-900/85 dark:shadow-black/40 dark:hover:border-sky-400/50"
      >
        <svg
          viewBox="0 0 64 64"
          className="h-14 w-14 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ai-loader-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>

          {/* Subtle rotating outer orbital ring */}
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="url(#ai-loader-grad)"
            strokeWidth="1.4"
            strokeDasharray="10 8"
            strokeLinecap="round"
            opacity="0.55"
            className="ai-loader-orbit"
          />

          {/* Neural Plan -> Act -> Observe triangle edges */}
          <path
            d="M32 14 L48 42 L16 42 Z"
            fill="none"
            stroke="url(#ai-loader-grad)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            opacity="0.45"
          />

          {/* Center routing core */}
          <circle
            cx="32"
            cy="33"
            r="3.2"
            fill="url(#ai-loader-grad)"
            className="ai-loader-core"
          />

          {/* Plan node (top) */}
          <circle
            cx="32"
            cy="14"
            r={phaseIdx === 0 ? 5 : 3.4}
            fill={phaseIdx === 0 ? '#4f46e5' : '#94a3b8'}
            className="transition-all duration-300"
          />
          {phaseIdx === 0 && (
            <circle
              cx="32"
              cy="14"
              r="8"
              fill="none"
              stroke="#4f46e5"
              strokeWidth="1.3"
              opacity="0.45"
              className="ai-loader-ring"
            />
          )}

          {/* Act node (bottom-right) */}
          <circle
            cx="48"
            cy="42"
            r={phaseIdx === 1 ? 5 : 3.4}
            fill={phaseIdx === 1 ? '#0284c7' : '#94a3b8'}
            className="transition-all duration-300"
          />
          {phaseIdx === 1 && (
            <circle
              cx="48"
              cy="42"
              r="8"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.3"
              opacity="0.5"
              className="ai-loader-ring"
            />
          )}

          {/* Observe node (bottom-left) */}
          <circle
            cx="16"
            cy="42"
            r={phaseIdx === 2 ? 5 : 3.4}
            fill={phaseIdx === 2 ? '#38bdf8' : '#94a3b8'}
            className="transition-all duration-300"
          />
          {phaseIdx === 2 && (
            <circle
              cx="16"
              cy="42"
              r="8"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.3"
              opacity="0.5"
              className="ai-loader-ring"
            />
          )}
        </svg>
      </button>

      <div className="space-y-1">
        <p className="font-mono text-xs font-semibold text-[#3730A3] dark:text-sky-200">
          &gt; {active.label}: <span className="font-normal text-slate-600 dark:text-slate-300">{active.status}</span>
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Tap icon to inspect agent loop
        </p>
      </div>
    </div>
  );
}
