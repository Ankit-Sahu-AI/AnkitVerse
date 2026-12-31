import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Github,
  Instagram,
  Mail,
  MessageSquareHeart,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.socials.email);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      <div className="max-w-2xl">
        <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
          <Mail className="h-3.5 w-3.5" />
          Let&apos;s Connect
        </div>

        <h1 className="animate-fade-up-delay-1 mt-5 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
          Get in <span className="brand-gradient-text">Touch</span>
        </h1>

        <p className="animate-fade-up-delay-2 mt-4 text-[15px] leading-[1.78] text-slate-600 sm:text-lg dark:text-slate-300">
          Actively building toward AI &amp; LLM Engineering (2026–2029) and open to Python/AI collaborations, open-source work, and sharp technical feedback. Reach out anytime — I typically reply within 24–48 hours.
        </p>
      </div>

      {/* Verified public contact links ONLY — no phone number, no LinkedIn */}
      <div className="mt-10 grid gap-5 sm:grid-cols-3 lg:gap-6">
        <Reveal delay={40}>
          <TiltCard className="h-full p-6 sm:p-7" contentClassName="flex flex-col">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <Github className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">GitHub</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              @{PROFILE.githubUsername}
            </p>
            <div className="mt-5">
              <InteractiveButton
                href={PROFILE.socials.github}
                target="_blank"
                rel="me noopener noreferrer"
                variant="secondary"
                className="min-h-[44px] w-full px-5 py-2 text-sm"
              >
                Open GitHub
                <ArrowRight className="h-4 w-4" />
              </InteractiveButton>
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={110}>
          <TiltCard className="h-full p-6 sm:p-7" contentClassName="flex flex-col">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <Instagram className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">Instagram</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              @ankit.codecraft
            </p>
            <div className="mt-5">
              <InteractiveButton
                href={PROFILE.socials.instagram}
                target="_blank"
                rel="me noopener noreferrer"
                variant="secondary"
                className="min-h-[44px] w-full px-5 py-2 text-sm"
              >
                Open Instagram
                <ArrowRight className="h-4 w-4" />
              </InteractiveButton>
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={180}>
          <TiltCard className="h-full p-6 sm:p-7" contentClassName="flex flex-col">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">Email</h2>
            <p className="mt-1.5 flex-1 break-all text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {PROFILE.socials.email}
            </p>
            <div className="mt-5 flex gap-2">
              <InteractiveButton
                href={`mailto:${PROFILE.socials.email}`}
                variant="primary"
                className="min-h-[44px] flex-1 px-4 py-2 text-sm"
              >
                Send Email
              </InteractiveButton>
              <InteractiveButton
                type="button"
                variant="secondary"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                title={copied ? 'Copied!' : 'Copy email'}
                className="min-h-[44px] w-11 shrink-0 px-0 py-0"
              >
                {copied ? (
                  <Check className="animate-check-burst h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </InteractiveButton>
              <span role="status" aria-live="polite" className="sr-only">{copied ? 'Email copied to clipboard.' : ''}</span>
            </div>
          </TiltCard>
        </Reveal>
      </div>

      {/* Closing CTA card */}
      <Reveal delay={120} className="mt-10">
        <TiltCard as="div" interactive={false} className="p-7 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">
                Have a challenge or honest feedback?
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                Drop a private coding/AI task on the Challenges page, or leave a quick rating on the
                Reviews page.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:shrink-0">
              <InteractiveButton to="/challenges" variant="primary" className="min-h-[46px] px-5 text-sm">
                <Send className="h-4 w-4" />
                Challenges
              </InteractiveButton>
              <InteractiveButton to="/reviews" variant="secondary" className="min-h-[46px] px-5 text-sm">
                <MessageSquareHeart className="h-4 w-4" />
                Reviews
              </InteractiveButton>
            </div>
          </div>
        </TiltCard>
      </Reveal>
    </section>
  );
}
