import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import {
  fetchPublicRepos,
  getRepoCategory,
  rankProjects,
  VERIFIED_REPO_SNAPSHOT,
} from '../lib/github.js';
import TiltCard from './TiltCard.jsx';
import InteractiveButton from './InteractiveButton.jsx';

const AUTO_SLIDE_MS = 6500;
const SWIPE_THRESHOLD_PX = 48;

const FLAGSHIP_MAP = new Map(
  PROFILE.flagshipBuilds.map((item) => [item.name.toLowerCase(), item])
);

function mergeAndRank(repos, ratingsByRepo) {
  const enriched = repos.map((repo) => {
    const curated = FLAGSHIP_MAP.get(String(repo.name || '').toLowerCase());
    return {
      ...repo,
      label: curated?.label || getRepoCategory(repo),
      summary: curated?.summary || repo.description,
      verifiedPoints: curated?.verifiedPoints || [],
      ratingStat:
        ratingsByRepo[repo.name] || ratingsByRepo[String(repo.name || '').toLowerCase()] || null,
    };
  });

  // Strictly Top → Low rank score (no upload-time ordering!)
  return rankProjects(enriched, ratingsByRepo).slice(0, 6);
}

/**
 * Interactive Top-Ranked Project Spotlight Slider.
 * - Ranked dynamically by rankProjects() (Top → Low score, NOT upload time)
 * - Touch swipe, pointer drag, Prev/Next buttons, Arrow keys, direct rank pills
 * - Auto-advance with progress hairline (pauses on hover, drag, focus & reduced motion)
 */
export default function FeaturedProjectSlider() {
  const [rawRepos, setRawRepos] = useState(VERIFIED_REPO_SNAPSHOT);
  const [ratingsByRepo, setRatingsByRepo] = useState({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartRef = useRef(null);
  const reducedMotionRef = useRef(false);
  const [isReduced, setIsReduced] = useState(false);

  // Instant LCP from snapshot, then hydrate live GitHub stars & Supabase ratings non-blockingly
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = Boolean(mq?.matches);
    setIsReduced(Boolean(mq?.matches));
    const onMq = (e) => {
      reducedMotionRef.current = e.matches;
      setIsReduced(e.matches);
    };
    mq?.addEventListener?.('change', onMq);

    let active = true;
    (async () => {
      try {
        const [repoRes, supaMod] = await Promise.all([
          fetchPublicRepos(),
          import('../lib/supabase.js'),
        ]);
        if (!active) return;
        if (repoRes?.repos?.length > 0) setRawRepos(repoRes.repos);
        if (supaMod?.fetchProjectRatingStats) {
          const ratingRes = await supaMod.fetchProjectRatingStats();
          if (active && ratingRes?.stats) setRatingsByRepo(ratingRes.stats);
        }
      } catch {
        // Keep snapshot ranking silently
      }
    })();

    return () => {
      active = false;
      mq?.removeEventListener?.('change', onMq);
    };
  }, []);

  const slides = useMemo(
    () => mergeAndRank(rawRepos, ratingsByRepo),
    [rawRepos, ratingsByRepo]
  );

  const safeIdx = slides.length > 0 ? activeIdx % slides.length : 0;
  const current = slides[safeIdx];

  const goTo = useCallback(
    (nextIdx) => {
      if (slides.length <= 1) return;
      const wrapped = ((nextIdx % slides.length) + slides.length) % slides.length;
      setDirection(nextIdx >= safeIdx ? 1 : -1);
      setActiveIdx(wrapped);
    },
    [safeIdx, slides.length]
  );

  const next = useCallback(() => goTo(safeIdx + 1), [goTo, safeIdx]);
  const prev = useCallback(() => goTo(safeIdx - 1), [goTo, safeIdx]);

  // Auto-advance (pauses when hovering, dragging, focused, tab hidden, or reduced motion)
  useEffect(() => {
    if (paused || isReduced || slides.length <= 1) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) {
        setDirection(1);
        setActiveIdx((i) => (i + 1) % slides.length);
      }
    }, AUTO_SLIDE_MS);
    return () => clearInterval(id);
  }, [paused, isReduced, slides.length, safeIdx]);

  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    dragStartRef.current = e.clientX;
    setPaused(true);
  };

  const handlePointerMove = (e) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    setDragOffset(Math.max(-90, Math.min(90, dx)));
  };

  const endDrag = () => {
    if (dragStartRef.current === null) return;
    if (dragOffset <= -SWIPE_THRESHOLD_PX) next();
    else if (dragOffset >= SWIPE_THRESHOLD_PX) prev();
    dragStartRef.current = null;
    setDragOffset(0);
    setPaused(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  if (!current) return null;

  const hasRating = current.ratingStat && current.ratingStat.count > 0;
  const breakdownTitle = `Score ${current.rankScore}/100 — Complexity ${current.rankBreakdown.complexity}, Rating ${current.rankBreakdown.rating}, Stars ${current.rankBreakdown.stars}, Completeness ${current.rankBreakdown.completeness}`;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Top ranked engineering builds"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        endDrag();
      }}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] focus-visible:ring-offset-4 rounded-[22px]"
    >
      {/* Main Interactive Slide Card */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{
          touchAction: 'pan-y',
          transform: dragOffset ? `translate3d(${dragOffset * 0.35}px, 0, 0)` : undefined,
        }}
        className="transition-transform duration-150 ease-out"
      >
        <TiltCard
          interactive={false}
          className="relative overflow-hidden p-6 sm:p-8 lg:p-10"
          contentClassName="flex flex-col"
        >
          {/* Animated Slide Content */}
          <div
            key={current.name}
            className={`flex flex-1 flex-col justify-between pb-5 ${
              direction >= 0 ? 'slide-enter-right' : 'slide-enter-left'
            }`}
          >
            {/* Top Meta Row: Rank + Category + Stars + Language + Slide Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  title={breakdownTitle}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-3 py-1 text-xs font-bold text-white shadow-sm shadow-indigo-500/25"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  #{current.rankPosition} Ranked · {current.rankScore}
                </span>

                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/85 px-3 py-1 text-xs font-semibold text-[#3730A3] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-sky-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {current.label}
                </span>

                {current.language && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {current.language}
                  </span>
                )}

                {hasRating && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/90 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300" />
                    {current.ratingStat.avg.toFixed(1)} ({current.ratingStat.count})
                  </span>
                )}

                {current.githubStars > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-slate-200">
                    <Star className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                    {current.githubStars}
                  </span>
                )}
              </div>

              {/* Prev / Counter / Next */}
              <div className="flex items-center gap-1.5">
                <span className="mr-1 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {safeIdx + 1}/{slides.length}
                </span>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous project"
                  className="tap-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-900/12 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-600 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next project"
                  className="tap-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-900/12 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-600 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Title & Summary */}
            <h3 className="mt-6 break-words text-2xl font-bold text-[#0F172A] sm:text-[2rem] dark:text-white">
              {current.name}
            </h3>

            <p className="mt-3 max-w-3xl text-[15px] leading-[1.72] text-slate-600 sm:text-base dark:text-slate-300">
              {current.summary}
            </p>

            {/* Highlights or Topics */}
            {current.verifiedPoints?.length > 0 ? (
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {current.verifiedPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 rounded-2xl border border-slate-900/6 bg-white/75 px-4 py-3 text-xs font-medium leading-relaxed text-slate-700 sm:text-[13px] dark:border-slate-700/50 dark:bg-slate-900/55 dark:text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5] dark:text-[#38BDF8]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              current.topics?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {current.topics.slice(0, 8).map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-slate-900/8 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700/60 dark:bg-slate-800/75 dark:text-slate-200"
                    >
                      #{topic}
                    </span>
                  ))}
                </div>
              )
            )}

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <InteractiveButton
                href={current.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="group min-h-[44px] px-5 py-2 text-sm"
              >
                <Github className="h-4 w-4" />
                View on GitHub
                <ArrowUpRight className="arrow-glide h-4 w-4" />
              </InteractiveButton>

              {current.homepage && (
                <InteractiveButton
                  href={current.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  className="min-h-[44px] px-5 py-2 text-sm"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </InteractiveButton>
              )}

              <InteractiveButton
                to={`/reviews?project=${encodeURIComponent(current.name)}`}
                variant="secondary"
                className="min-h-[44px] px-5 py-2 text-sm"
              >
                Leave Feedback
              </InteractiveButton>

              <span className="ml-auto hidden text-xs text-slate-500 sm:inline-block dark:text-slate-400">
                Swipe or press ← → to slide
              </span>
            </div>
          </div>

          {/* Subtle Auto-Advance Progress Hairline */}
          {!isReduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-slate-900/5 dark:bg-white/5"
            >
              <div
                key={`${safeIdx}-${paused}`}
                style={{
                  animationDuration: `${AUTO_SLIDE_MS}ms`,
                  animationPlayState: paused ? 'paused' : 'running',
                }}
                className="slider-progress-bar h-full w-full origin-left bg-gradient-to-r from-[#4F46E5] to-[#38BDF8] dark:from-[#818CF8] dark:to-[#38BDF8]"
              />
            </div>
          )}
        </TiltCard>
      </div>

      {/* Direct Rank Jump Strip (Top → Low order) */}
      <div
        role="group"
        aria-label="Jump to ranked project"
        className="mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]"
      >
        {slides.map((proj, idx) => {
          const active = idx === safeIdx;
          return (
            <button
              key={proj.name}
              type="button"
              aria-pressed={active}
              onClick={() => goTo(idx)}
              className={`tap-press inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                active
                  ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                  : 'border border-slate-900/10 bg-white/88 text-slate-700 hover:border-indigo-300 hover:text-[#4F46E5] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-400/50 dark:hover:text-sky-200'
              }`}
            >
              <span
                className={`font-mono text-[11px] font-bold ${
                  active ? 'text-sky-200' : 'text-[#4F46E5] dark:text-sky-300'
                }`}
              >
                #{proj.rankPosition}
              </span>
              <span className="max-w-[160px] truncate">{proj.name}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {proj.rankScore}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tiny transparent note explaining the ranking */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>
          Auto-ranked Top → Low by complexity, community rating, GitHub stars &amp; completeness.
        </span>
        <Link
          to="/projects"
          className="group inline-flex items-center gap-1 font-semibold text-[#4F46E5] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:text-sky-300"
        >
          See all rankings
          <ArrowRight className="arrow-glide h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
