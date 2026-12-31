import { Github, Instagram, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import BrandMark from './BrandMark.jsx';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-auto border-t border-slate-900/8 bg-white/70 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-300">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <BrandMark size="sm" alt="AnkitVerse logo" />
          <p>
            © {year}{' '}
            <span className="font-semibold text-[#0F172A] dark:text-white">{PROFILE.brand}</span> —
            Built by {PROFILE.name}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={PROFILE.socials.github}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="GitHub profile"
            className="tap-press flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            <Github className="h-[18px] w-[18px]" />
          </a>
          <a
            href={PROFILE.socials.instagram}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="Instagram profile"
            className="tap-press flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            <Instagram className="h-[18px] w-[18px]" />
          </a>
          <a
            href={`mailto:${PROFILE.socials.email}`}
            aria-label="Send email"
            className="tap-press flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            <Mail className="h-[18px] w-[18px]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
