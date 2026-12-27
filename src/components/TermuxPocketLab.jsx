import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, RotateCcw, Terminal } from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import { VERIFIED_REPO_SNAPSHOT } from '../lib/github.js';

const QUICK_COMMANDS = [
  'whoami',
  'ls projects',
  'kaiser --info',
  'cat roadmap',
  'cat stack',
  'contact',
  'clear',
];

function runCommand(rawInput) {
  const cmd = rawInput.trim().toLowerCase().replace(/\s+/g, ' ');

  if (!cmd) return null;

  if (cmd === 'clear') {
    return { type: 'clear' };
  }

  if (cmd === 'help') {
    return {
      lines: [
        'Available commands:',
        '  whoami         — short intro about Ankit Sahu',
        '  ls projects    — verified public GitHub repositories',
        '  kaiser --info  — verified facts about Kaiser-AI-Termux-v1',
        '  cat roadmap    — 2026–2029 AI Engineering learning track',
        '  cat stack      — tools currently used vs. learning',
        '  contact        — verified public links (no phone numbers)',
        '  clear          — clear terminal output',
      ],
    };
  }

  if (cmd === 'whoami') {
    return {
      lines: [
        `${PROFILE.name} — ${PROFILE.badge}`,
        `Location: ${PROFILE.location}`,
        'Focus: Python CLI tools, AI automation & LLM workflows built phone-first (Termux / Pydroid 3).',
        `Goal: ${PROFILE.goal}`,
      ],
    };
  }

  if (cmd === 'ls projects' || cmd === 'ls') {
    return {
      lines: [
        `Public repositories under github.com/${PROFILE.githubUsername}:`,
        ...VERIFIED_REPO_SNAPSHOT.map((repo) => {
          const lang = repo.language ? `[${repo.language}]` : '[Repo]';
          return `  ${repo.name.padEnd(40, ' ')} ${lang}`;
        }),
        '',
        'Tip: run `kaiser --info` or open /projects to inspect & filter.',
      ],
    };
  }

  if (cmd === 'kaiser --info' || cmd === 'kaiser') {
    return {
      lines: [
        'Kaiser-AI-Termux-v1  (Python • Android Termux)',
        '──────────────────────────────────────────────────',
        'A modular, zero-crash autonomous AI agent framework built',
        'for Android Termux with multi-provider fallback and persistent memory.',
        '',
        'Verified README highlights:',
        '  • Persistent memory across sessions',
        '  • Multi-provider LLM fallback',
        '  • File ops, shell execution, Python runner & web server tools',
        '  • Termux integration: battery, notifications, clipboard & TTS',
        '',
        'Repo: https://github.com/Ankit-Sahu-AI/Kaiser-AI-Termux-v1',
      ],
    };
  }

  if (cmd === 'cat roadmap') {
    return {
      lines: PROFILE.roadmap.flatMap((phase, idx) => [
        `${idx + 1}. ${phase.phase} [${phase.status}] — ${phase.title}`,
        `   ${phase.detail}`,
      ]),
    };
  }

  if (cmd === 'cat stack') {
    return {
      lines: [
        '[Using]',
        ...PROFILE.skillsUsing.map((s) => `  • ${s.name} — ${s.detail}`),
        '',
        '[Currently Learning]',
        ...PROFILE.skillsLearning.map((s) => `  • ${s.name} — ${s.detail}`),
      ],
    };
  }

  if (cmd === 'contact') {
    return {
      lines: [
        `GitHub    : ${PROFILE.socials.github}`,
        `Instagram : ${PROFILE.socials.instagram}`,
        `Email     : ${PROFILE.socials.email}`,
      ],
    };
  }

  return {
    isError: true,
    lines: [
      `termux: command not found: ${rawInput.trim()}`,
      `Try: ${QUICK_COMMANDS.join(', ')}`,
    ],
  };
}

const INITIAL_ENTRIES = [
  {
    id: 'boot-1',
    command: 'whoami',
    output: runCommand('whoami'),
  },
];

/**
 * Interactive Termux Pocket Lab terminal styled for the Calm Intelligence palette.
 */
export default function TermuxPocketLab() {
  const [entries, setEntries] = useState(INITIAL_ENTRIES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState(['whoami']);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const outputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = outputRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const execute = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const result = runCommand(trimmed);
    setHistory((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 20));
    setHistoryIdx(-1);
    setInput('');

    if (result?.type === 'clear') {
      setEntries([]);
      return;
    }

    setEntries((prev) => [
      ...prev.slice(-14),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: trimmed,
        output: result,
      },
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    execute(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
        return;
      }
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    }
  };

  return (
    <div
      id="termux-lab"
      className="overflow-hidden rounded-[20px] border border-slate-900/12 bg-[#0B1120] p-0 text-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)] dark:border-slate-700/75 dark:bg-[#070C17]"
    >
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 bg-slate-900/90 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
            termux-pocket-lab — ankit@android
          </span>
        </div>

        <button
          type="button"
          onClick={() => setEntries(INITIAL_ENTRIES)}
          aria-label="Reset terminal"
          title="Reset terminal"
          className="tap-press inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 text-[11px] font-medium text-slate-300 hover:border-sky-400/50 hover:text-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Quick one-tap command chips */}
      <div
        aria-label="Quick terminal commands"
        className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/90 bg-slate-900/55 px-4 py-2.5 sm:px-5"
      >
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              execute(cmd);
              inputRef.current?.focus();
            }}
            className="tap-press cursor-pointer rounded-full border border-slate-700/75 bg-slate-800/75 px-3 py-1 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:border-[#38BDF8]/60 hover:bg-indigo-500/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal output */}
      <div
        ref={outputRef}
        onClick={() => inputRef.current?.focus()}
        role="log"
        aria-live="polite"
        aria-label="Termux terminal output"
        className="h-[260px] overflow-y-auto px-4 py-4 font-mono text-[12.5px] leading-[1.65] sm:h-[280px] sm:px-5 sm:text-[13px]"
      >
        {entries.length === 0 ? (
          <p className="text-slate-400">
            Terminal cleared. Tap a command chip above or type{' '}
            <span className="text-[#38BDF8]">help</span>.
          </p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="mb-4 last:mb-0">
              <div className="flex items-center gap-2 text-sky-300">
                <span className="select-none text-indigo-400">~ $</span>
                <span className="font-semibold text-white">{entry.command}</span>
              </div>
              {entry.output?.lines && (
                <pre
                  className={`mt-1 whitespace-pre-wrap break-words font-mono text-[12px] leading-[1.6] sm:text-[12.5px] ${
                    entry.output.isError ? 'text-amber-300' : 'text-slate-300'
                  }`}
                >
                  {entry.output.lines.join('\n')}
                </pre>
              )}
            </div>
          ))
        )}
      </div>

      {/* Input prompt */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-800/90 bg-slate-900/75 px-4 py-3 sm:px-5"
      >
        <label htmlFor="termux-command-input" className="sr-only">
          Termux command input
        </label>
        <span aria-hidden="true" className="select-none font-mono text-sm font-semibold text-indigo-400">
          ~ $
        </span>
        <input
          ref={inputRef}
          id="termux-command-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
          placeholder="Type a command (e.g. kaiser --info)..."
          className="min-w-0 flex-1 bg-transparent font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none"
        />
        <span aria-hidden="true" className="terminal-caret hidden h-4 w-[7px] bg-[#38BDF8] sm:inline-block" />
        <button
          type="submit"
          aria-label="Run command"
          className="tap-press inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-indigo-500/25 px-3 font-mono text-xs font-semibold text-sky-200 ring-1 ring-indigo-400/35 hover:bg-indigo-500/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          Run
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
