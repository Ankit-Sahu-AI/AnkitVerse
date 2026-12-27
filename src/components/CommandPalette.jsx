import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  FolderGit2,
  Github,
  Home,
  Instagram,
  Mail,
  MessageSquareHeart,
  Moon,
  Search,
  Send,
  Sun,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import BrandMark from './BrandMark.jsx';

/**
 * Accessible ⌘K / Ctrl+K Command Palette rendered via createPortal to document.body.
 * Uses native <dialog>.showModal() for top-layer promotion, inert background,
 * Esc/back-gesture dismissal, focus containment, and focus return.
 */
export default function CommandPalette({ open, onClose, isDark, onToggleTheme }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const navigate = useNavigate();

  const items = useMemo(() => {
    const go = (path) => () => {
      onClose();
      navigate(path);
    };

    const openExternal = (url) => () => {
      onClose();
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    const goTermux = () => {
      onClose();
      navigate('/#termux-lab');
      setTimeout(() => {
        const target = document.getElementById('termux-lab');
        if (target) {
          const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        }
      }, 120);
    };

    const copyEmail = async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.socials.email);
        setCopiedEmail(true);
        setTimeout(() => {
          setCopiedEmail(false);
          onClose();
        }, 650);
      } catch {
        onClose();
      }
    };

    return [
      {
        id: 'nav-home',
        group: 'Pages',
        label: 'Home',
        hint: '3D robot hero, Termux lab & flagship builds',
        keywords: 'home start robot hero overview',
        icon: Home,
        action: go('/'),
      },
      {
        id: 'nav-about',
        group: 'Pages',
        label: 'About',
        hint: 'Skills toggle, education & 2026–2029 roadmap',
        keywords: 'about skills roadmap education haridwar bca',
        icon: User,
        action: go('/about'),
      },
      {
        id: 'nav-projects',
        group: 'Pages',
        label: 'Projects',
        hint: 'Filter, search & inspect public GitHub repos',
        keywords: 'projects repos github kaiser termux python',
        icon: FolderGit2,
        action: go('/projects'),
      },
      {
        id: 'nav-reviews',
        group: 'Pages',
        label: 'Reviews',
        hint: 'Read approved feedback or rate a project',
        keywords: 'reviews rating feedback stars',
        icon: MessageSquareHeart,
        action: go('/reviews'),
      },
      {
        id: 'nav-challenges',
        group: 'Pages',
        label: 'Challenges',
        hint: 'Send a private coding or AI workflow challenge',
        keywords: 'challenges submit idea python ai starter',
        icon: Send,
        action: go('/challenges'),
      },
      {
        id: 'nav-contact',
        group: 'Pages',
        label: 'Contact',
        hint: 'Verified GitHub, Instagram & email links',
        keywords: 'contact email social connect',
        icon: Mail,
        action: go('/contact'),
      },
      {
        id: 'act-termux',
        group: 'Actions',
        label: 'Open Termux Pocket Lab',
        hint: 'Try whoami, ls projects, kaiser --info',
        keywords: 'terminal termux lab shell whoami kaiser cli',
        icon: Terminal,
        action: goTermux,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: isDark ? 'Use #FAFAF7 Calm Light theme' : 'Use #0B1120 Calm Dark theme',
        keywords: 'theme dark light mode toggle appearance',
        icon: isDark ? Sun : Moon,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-roadmap',
        group: 'Actions',
        label: 'Jump to 2026–2029 Roadmap',
        hint: 'Self-directed AI Engineering path on About',
        keywords: 'roadmap 2026 2029 plan learning',
        icon: Compass,
        action: () => {
          onClose();
          navigate('/about');
          setTimeout(() => {
            const target = document.getElementById('roadmap-track');
            if (target) {
              const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
              target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
            }
          }, 120);
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: copiedEmail ? 'Email Copied!' : 'Copy Email Address',
        hint: PROFILE.socials.email,
        keywords: 'copy email address mail ankitsahupoco',
        icon: copiedEmail ? Check : Copy,
        action: copyEmail,
      },
      {
        id: 'ext-github',
        group: 'Links',
        label: 'GitHub Profile',
        hint: `@${PROFILE.githubUsername}`,
        keywords: 'github external profile repos',
        icon: Github,
        action: openExternal(PROFILE.socials.github),
      },
      {
        id: 'ext-instagram',
        group: 'Links',
        label: 'Instagram',
        hint: '@ankit.codecraft',
        keywords: 'instagram social external',
        icon: Instagram,
        action: openExternal(PROFILE.socials.instagram),
      },
    ];
  }, [copiedEmail, isDark, navigate, onClose, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setQuery('');
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
  const isOutsideDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handlePointerDown = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    pressedOutsideRef.current = isOutsideDialog(e, dialog);
  };

  const handlePointerUp = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (pressedOutsideRef.current && isOutsideDialog(e, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const handleKeyDown = (e) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) target.action();
    }
  };

  const grouped = useMemo(() => {
    const order = ['Pages', 'Actions', 'Links'];
    return order
      .map((group) => ({
        group,
        items: filtered.filter((item) => item.group === group),
      }))
      .filter((section) => section.items.length > 0);
  }, [filtered]);

  let flatIndex = -1;

  return createPortal(
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Command palette"
      onClose={handleDialogClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="calm-dialog max-w-xl"
    >
      <div className="overflow-hidden rounded-[20px] border border-slate-900/12 bg-[#FAFAF7] shadow-2xl shadow-slate-900/25 dark:border-slate-700/80 dark:bg-[#0F172A] dark:shadow-black/65">
        {/* Header with circular brand mark & search input */}
        <div className="flex items-center gap-3 border-b border-slate-900/8 px-4 py-3.5 dark:border-slate-700/60">
          <BrandMark size="sm" alt="AnkitVerse" />
          <div className="relative flex flex-1 items-center gap-2">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Jump to a page, tool, or action..."
              aria-label="Search commands"
              className="w-full bg-transparent text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close command palette"
            className="tap-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/80 text-slate-600 hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results list */}
        <div className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matches for &ldquo;{query}&rdquo;. Try &ldquo;projects&rdquo;, &ldquo;termux&rdquo;, or &ldquo;theme&rdquo;.
            </p>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  {section.group}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    flatIndex += 1;
                    const idx = flatIndex;
                    const isActive = idx === activeIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.action}
                        className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus:outline-none ${
                          isActive
                            ? 'bg-indigo-50 text-[#3730A3] ring-1 ring-indigo-500/16 dark:bg-indigo-500/20 dark:text-sky-200 dark:ring-sky-400/25'
                            : 'text-[#0F172A] hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            isActive
                              ? 'bg-white text-[#4F46E5] shadow-xs dark:bg-slate-900 dark:text-sky-300'
                              : 'bg-slate-100/90 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{item.label}</span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.hint}
                          </span>
                        </span>
                        <ArrowRight
                          className={`arrow-glide h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-[#4F46E5] opacity-100 dark:text-sky-300'
                              : 'opacity-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 bg-white/60 px-4 py-2.5 text-[11px] text-slate-500 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-slate-400">
          <span className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-slate-900/12 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                ↑↓
              </kbd>{' '}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-slate-900/12 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                ↵
              </kbd>{' '}
              open
            </span>
            <span>
              <kbd className="rounded border border-slate-900/12 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                esc
              </kbd>{' '}
              close
            </span>
          </span>
          <span className="font-medium text-slate-600 dark:text-slate-300">AnkitVerse Quick Jump</span>
        </div>
      </div>
    </dialog>,
    document.body
  );
}
