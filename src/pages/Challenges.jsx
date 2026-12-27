import { useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Send, Sparkles } from 'lucide-react';
import { isSupabaseConfigured, submitChallenge } from '../lib/supabase.js';
import { getCooldownRemainingSec, markSubmitted } from '../lib/cooldown.js';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';

const COOLDOWN_KEY = 'ankitverse_challenge_cooldown';

function validateChallenge({ visitorName, contactInfo, taskTitle, taskDetails }) {
  const name = visitorName.trim();
  const contact = contactInfo.trim();
  const title = taskTitle.trim();
  const details = taskDetails.trim();

  if (name.length < 2 || name.length > 60) {
    return 'Please enter your name (2 to 60 characters).';
  }
  if (contact.length < 4 || contact.length > 120) {
    return 'Please share a valid email or social handle (4 to 120 characters).';
  }
  if (title.length < 4 || title.length > 120) {
    return 'Please enter a short task title (4 to 120 characters).';
  }
  if (details.length < 10 || details.length > 1500) {
    return 'Please describe the challenge (10 to 1500 characters).';
  }
  return null;
}

export default function Challenges() {
  const [visitorName, setVisitorName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDetails, setTaskDetails] = useState('');
  const [selectedChip, setSelectedChip] = useState(null);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const applyStarterChip = (chip) => {
    setSelectedChip(chip.label);
    setTaskTitle(chip.title);
    setTaskDetails(chip.details);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Honeypot trap
    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    const cooldownSec = getCooldownRemainingSec(COOLDOWN_KEY);
    if (cooldownSec > 0) {
      setError(`Please wait ${cooldownSec}s before sending another challenge.`);
      return;
    }

    const validationError = validateChallenge({
      visitorName,
      contactInfo,
      taskTitle,
      taskDetails,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    const result = await submitChallenge({
      visitorName,
      contactInfo,
      taskTitle,
      taskDetails,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    markSubmitted(COOLDOWN_KEY);
    setVisitorName('');
    setContactInfo('');
    setTaskTitle('');
    setTaskDetails('');
    setSelectedChip(null);
    setSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      <div className="max-w-2xl">
        <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
          <Sparkles className="h-3.5 w-3.5" />
          Coding &amp; AI Challenges
        </div>

        <h1 className="animate-fade-up-delay-1 mt-5 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
          Send a <span className="brand-gradient-text">Challenge</span>
        </h1>

        <p className="animate-fade-up-delay-2 mt-4 text-[15px] leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
          Got a Python CLI idea, automation problem, or beginner-friendly AI workflow you want me to
          try building? Send it over privately.
        </p>
      </div>

      <Reveal className="mt-10">
        <TiltCard as="div" className="p-6 sm:p-10">
          {/* Explicit privacy guarantee */}
          <div className="flex items-start gap-3 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-4 text-sm text-[#3730A3] dark:border-indigo-400/25 dark:bg-indigo-500/12 dark:text-sky-200">
            <Lock className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="leading-relaxed">
              <strong>Private by design:</strong> Your contact details and challenge submission are
              write-only via Supabase Row Level Security. Only Ankit can read them — they are never
              shown publicly.
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/85 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
              <span>
                Supabase is not connected yet. Add your project URL and publishable key in{' '}
                <code className="rounded bg-amber-200/60 px-1 py-0.5 font-mono dark:bg-amber-900/50">
                  .env
                </code>{' '}
                to enable live challenge submissions.
              </span>
            </div>
          )}

          {submitted ? (
            <div className="animate-success-pop mt-8 py-6 text-center">
              <div className="animate-check-burst mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-[#0F172A] dark:text-white">
                Challenge Received
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                Thank you for sending this task! It has been stored privately for Ankit to review.
              </p>
              <div className="mt-6">
                <InteractiveButton variant="secondary" onClick={() => setSubmitted(false)}>
                  Send Another Challenge
                </InteractiveButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {/* Hidden honeypot field */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="challenge-company">Company</label>
                <input
                  id="challenge-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* One-tap starter idea chips */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Need inspiration? Tap a starter idea
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {PROFILE.challengeStarters.map((chip) => {
                    const active = selectedChip === chip.label;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => applyStarterChip(chip)}
                        className={`tap-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                          active
                            ? 'bg-[#4F46E5] text-white shadow-xs dark:bg-indigo-500'
                            : 'border border-indigo-200/80 bg-white/90 text-[#3730A3] hover:border-indigo-400 hover:bg-indigo-50/80 dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200 dark:hover:border-sky-400/50 dark:hover:bg-indigo-500/20'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="challenge-name"
                    className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Your Name
                  </label>
                  <input
                    id="challenge-name"
                    type="text"
                    maxLength={60}
                    placeholder="Enter your name"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="input-calm mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/90 px-4 text-base text-[#0F172A] placeholder:text-slate-400 sm:text-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="challenge-contact"
                    className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Contact (Email or Handle)
                  </label>
                  <input
                    id="challenge-contact"
                    type="text"
                    maxLength={120}
                    placeholder="you@example.com or @handle"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className="input-calm mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/90 px-4 text-base text-[#0F172A] placeholder:text-slate-400 sm:text-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="challenge-title"
                  className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Task Title
                </label>
                <input
                  id="challenge-title"
                  type="text"
                  maxLength={120}
                  placeholder="Short title for the task or idea"
                  value={taskTitle}
                  onChange={(e) => {
                    setTaskTitle(e.target.value);
                    if (selectedChip) setSelectedChip(null);
                  }}
                  className="input-calm mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/90 px-4 text-base text-[#0F172A] placeholder:text-slate-400 sm:text-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="challenge-details"
                    className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Task Details
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {taskDetails.trim().length}/1500
                  </span>
                </div>
                <textarea
                  id="challenge-details"
                  rows={5}
                  maxLength={1500}
                  placeholder="Describe the problem, expected output, or any helpful context..."
                  value={taskDetails}
                  onChange={(e) => {
                    setTaskDetails(e.target.value);
                    if (selectedChip) setSelectedChip(null);
                  }}
                  className="input-calm mt-1.5 w-full resize-y rounded-2xl border border-slate-900/12 bg-white/90 px-4 py-3 text-base leading-relaxed text-[#0F172A] placeholder:text-slate-400 sm:text-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <InteractiveButton
                type="submit"
                variant="primary"
                disabled={submitting || !isSupabaseConfigured}
                className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Private Challenge'}
              </InteractiveButton>
            </form>
          )}
        </TiltCard>
      </Reveal>
    </section>
  );
}
