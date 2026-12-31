import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  Eye,
  FolderGit2,
  Github,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  fetchPublicRepos,
  formatCacheAge,
  getRepoCategory,
  REPO_CATEGORIES,
  sortReposByWeightedRating,
} from '../lib/github.js';
import { fetchApprovedProjectComments, fetchProjectRatingStats } from '../lib/supabase.js';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';

function ProjectSkeleton() {
  return (
    <div className="glass-card flex min-h-[264px] flex-col p-6 sm:p-7" aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <div className="h-6 w-32 animate-pulse rounded-full bg-slate-200/85 dark:bg-slate-800" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200/75 dark:bg-slate-800/80" />
      </div>
      <div className="mt-4 h-6 w-2/3 animate-pulse rounded-lg bg-slate-200/85 dark:bg-slate-800" />
      <div className="mt-3 flex-1 space-y-2">
        <div className="h-4 w-full animate-pulse rounded-md bg-slate-200/65 dark:bg-slate-800/70" />
        <div className="h-4 w-5/6 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800/65" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-900/6 pt-3.5 dark:border-slate-700/50">
        <div className="h-3.5 w-16 animate-pulse rounded-md bg-slate-200/65 dark:bg-slate-800/70" />
        <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-200/65 dark:bg-slate-800/70" />
      </div>
      <div className="mt-4 flex gap-2.5">
        <div className="h-11 w-24 animate-pulse rounded-full bg-slate-200/85 dark:bg-slate-800" />
        <div className="h-11 w-24 animate-pulse rounded-full bg-slate-200/70 dark:bg-slate-800/75" />
      </div>
    </div>
  );
}

function getRepoComments(commentsByRepo, repoName) {
  if (!commentsByRepo || !repoName) return [];
  if (commentsByRepo[repoName]) return commentsByRepo[repoName];
  const lower = repoName.toLowerCase();
  const match = Object.entries(commentsByRepo).find(([key]) => key.toLowerCase() === lower);
  return match ? match[1] : [];
}

function getRepoRatingStat(ratingsByRepo, repoName) {
  if (!ratingsByRepo || !repoName) return null;
  return ratingsByRepo[repoName] || ratingsByRepo[repoName.toLowerCase()] || null;
}

/**
 * Viewport-centered Inspect modal rendered via createPortal to document.body.
 * Uses native <dialog>.showModal() for accessible focus containment, top-layer
 * rendering, Esc/back-gesture dismissal, and scroll containment.
 */
function ProjectInspectModal({ repo, stat, comments, onClose }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (repo) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [repo]);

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

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = '';
    onClose();
  };

  if (!repo) return null;

  const hasRatings = stat && stat.count > 0;
  const category = getRepoCategory(repo);

  return createPortal(
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="inspect-modal-title"
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="calm-dialog max-w-2xl"
    >
      <div className="max-h-[85dvh] overflow-y-auto rounded-[20px] border border-slate-400/70 bg-[#FAFAF7] p-6 shadow-2xl shadow-slate-900/25 sm:p-8 dark:border-slate-500/80 dark:bg-[#0F172A] dark:shadow-black/65">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/85 px-3 py-1 text-xs font-semibold text-[#3730A3] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-sky-200">
                {category}
              </span>
              {repo.language && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {repo.language}
                </span>
              )}
            </div>
            <h2
              id="inspect-modal-title"
              className="mt-3 break-words text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white"
            >
              {repo.name}
            </h2>
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Close project details"
            className="tap-press flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/85 text-slate-700 hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-500/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-sky-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Description */}
        <p
          className={`mt-4 text-[15px] leading-[1.75] ${
            repo.description === 'Description coming soon'
              ? 'italic text-slate-500 dark:text-slate-400'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {repo.description}
        </p>

        {/* Verified GitHub metadata */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-900/6 bg-white/75 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              GitHub Stars
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-white">
              <Github className="h-4 w-4 text-[#4F46E5] dark:text-sky-300" />
              {repo.githubStars}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-900/6 bg-white/75 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Visitor Rating
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-white">
              <Star
                className={`h-4 w-4 ${
                  hasRatings
                    ? 'fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300'
                    : 'text-slate-400'
                }`}
              />
              {hasRatings ? `${stat.avg.toFixed(1)} / 5 (${stat.count})` : 'None yet'}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-slate-900/6 bg-white/75 p-3.5 sm:col-span-1 dark:border-slate-700/50 dark:bg-slate-900/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Last Updated
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-white">
              <Calendar className="h-4 w-4 text-[#4F46E5] dark:text-sky-300" />
              {repo.updatedAt
                ? new Date(repo.updatedAt).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Unknown'}
            </p>
          </div>
        </div>

        {/* Topics */}
        {repo.topics?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {repo.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full bg-slate-100/90 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300"
              >
                {topic}
              </span>
            ))}
          </div>
        )}

        {/* Approved Comments — only shown when present */}
        {comments.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-900/6 bg-white/70 p-4 dark:border-slate-700/50 dark:bg-slate-900/55">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Approved Visitor Comments ({comments.length})
            </p>
            <ul className="mt-3 space-y-3">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="border-t border-slate-900/6 pt-3 first:border-t-0 first:pt-0 dark:border-slate-700/40"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                      {c.reviewer_name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-800 dark:text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300" />
                      {c.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.comment}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Modal actions */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <InteractiveButton
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            className="group min-h-[44px] px-5 py-2 text-sm"
          >
            <Github className="h-4 w-4" />
            Open on GitHub
            <ArrowUpRight className="arrow-glide h-4 w-4" />
          </InteractiveButton>

          <InteractiveButton
            to={`/reviews?project=${encodeURIComponent(repo.name)}`}
            onClick={() => dialogRef.current?.close()}
            variant="secondary"
            className="min-h-[44px] px-5 py-2 text-sm"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Rate &amp; Comment
          </InteractiveButton>

          {repo.homepage && (
            <InteractiveButton
              href={repo.homepage}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              className="min-h-[44px] px-5 py-2 text-sm"
            >
              <ExternalLink className="h-4 w-4" />
              Live Site
            </InteractiveButton>
          )}
        </div>
      </div>
    </dialog>,
    document.body
  );
}

export default function Projects() {
  const [state, setState] = useState({
    loading: true,
    refreshing: false,
    repos: [],
    ratingsByRepo: {},
    commentsByRepo: {},
    fetchedAt: null,
    source: 'none',
    rateLimited: false,
    error: null,
  });

  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedRepo, setInspectedRepo] = useState(null);

  const loadRepos = useCallback(async ({ forceRefresh = false } = {}) => {
    setState((prev) => ({
      ...prev,
      loading: prev.repos.length === 0 && !forceRefresh,
      refreshing: forceRefresh,
    }));

    const [repoResult, ratingResult, commentsResult] = await Promise.all([
      fetchPublicRepos({ forceRefresh }),
      fetchProjectRatingStats(),
      fetchApprovedProjectComments(),
    ]);

    const ratingsByRepo = ratingResult.stats || {};
    const commentsByRepo = commentsResult.commentsByRepo || {};
    const sortedRepos = sortReposByWeightedRating(repoResult.repos, ratingsByRepo);

    setState({
      loading: false,
      refreshing: false,
      repos: sortedRepos,
      ratingsByRepo,
      commentsByRepo,
      fetchedAt: repoResult.fetchedAt,
      source: repoResult.source,
      rateLimited: repoResult.rateLimited,
      error: repoResult.error,
    });
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  const categoryCounts = useMemo(() => {
    const counts = { All: state.repos.length };
    for (const repo of state.repos) {
      const cat = getRepoCategory(repo);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [state.repos]);

  const visibleRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.repos.filter((repo) => {
      const matchesCat = category === 'All' || getRepoCategory(repo) === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        String(repo.description || '').toLowerCase().includes(q) ||
        String(repo.language || '').toLowerCase().includes(q) ||
        (repo.topics || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, searchQuery, state.repos]);

  const showFeaturedSpan = category === 'All' && searchQuery.trim() === '' && visibleRepos.length > 2;
  const cacheAge = formatCacheAge(state.fetchedAt);

  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
            <Github className="h-3.5 w-3.5" />
            GitHub • {PROFILE.githubUsername}
          </div>

          <h1 className="animate-fade-up-delay-1 mt-5 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
            Public <span className="brand-gradient-text">Projects</span>
          </h1>

          <p className="animate-fade-up-delay-2 mt-4 text-[15px] leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
            Live-synced from public GitHub repositories of{' '}
            <span className="font-semibold text-[#0F172A] dark:text-white">
              {PROFILE.githubUsername}
            </span>{' '}
            and automatically ranked Top → Low by complexity, community ratings, stars, and
            completeness.
          </p>
        </div>

        <div className="animate-fade-up-delay-2 flex flex-col items-start gap-2 sm:items-end">
          <InteractiveButton
            variant="secondary"
            onClick={() => loadRepos({ forceRefresh: true })}
            disabled={state.loading || state.refreshing}
            className="min-h-[44px] px-5 py-2.5 text-sm disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${state.refreshing ? 'animate-spin' : ''}`} />
            {state.refreshing ? 'Refreshing...' : 'Refresh'}
          </InteractiveButton>
          <span className="inline-block min-h-[16px] text-xs text-slate-600 dark:text-slate-400">
            {state.source === 'snapshot'
              ? 'Offline snapshot'
              : cacheAge
                ? `Updated ${cacheAge}${state.source === 'cache' || state.source === 'stale-cache' ? ' (cached)' : ''}`
                : ''}
          </span>
        </div>
      </div>

      {/* Filter pills + search bar */}
      {!state.loading && state.repos.length > 0 && (
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {REPO_CATEGORIES.map((cat) => {
              const count = categoryCounts[cat] || 0;
              if (cat !== 'All' && count === 0) return null;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`tap-press inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25 dark:bg-[#4F46E5] dark:text-white'
                      : 'border border-slate-900/10 bg-white/85 text-slate-700 hover:border-indigo-300 hover:text-[#4F46E5] dark:border-slate-700/70 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:border-sky-400/50 dark:hover:text-sky-200'
                  }`}
                >
                  {cat}
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search repos, language..."
              aria-label="Search projects"
              className="input-calm min-h-[44px] w-full rounded-full border border-slate-400/70 bg-white/90 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-500 dark:border-slate-500/80 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
          </div>
        </div>
      )}

      {/* Rate limit / error / snapshot notice */}
      {state.error && (
        <div
          role="status"
          className="animate-fade-up mt-6 flex items-start gap-3 rounded-[20px] border border-amber-300/70 bg-amber-50/85 p-4 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <p className="leading-relaxed">{state.error}</p>
        </div>
      )}

      {/* Loading skeletons */}
      {state.loading && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
          <ProjectSkeleton />
          <ProjectSkeleton />
          <ProjectSkeleton />
          <ProjectSkeleton />
        </div>
      )}

      {/* Empty state (no repos at all) */}
      {!state.loading && state.repos.length === 0 && (
        <Reveal className="mt-10">
          <TiltCard className="p-8 text-center sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <FolderGit2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-[#0F172A] dark:text-white">
              Projects temporarily unavailable
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-[1.7] text-slate-600 dark:text-slate-300">
              Please try refreshing in a little while, or browse the GitHub profile directly.
            </p>
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <InteractiveButton
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                <Github className="h-4 w-4" />
                Visit GitHub Profile
              </InteractiveButton>
              <InteractiveButton
                variant="secondary"
                onClick={() => loadRepos({ forceRefresh: true })}
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </InteractiveButton>
            </div>
          </TiltCard>
        </Reveal>
      )}

      {/* No search/filter matches */}
      {!state.loading && state.repos.length > 0 && visibleRepos.length === 0 && (
        <div className="glass-card mt-8 p-8 text-center">
          <p className="text-base font-semibold text-[#0F172A] dark:text-white">
            No matching repositories
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Try clearing your search or switching back to the All filter.
          </p>
          <div className="mt-5">
            <InteractiveButton
              variant="secondary"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
              }}
              className="min-h-[42px] px-5 py-2 text-sm"
            >
              Reset Filters
            </InteractiveButton>
          </div>
        </div>
      )}

      {/* Public repos grid */}
      {!state.loading && visibleRepos.length > 0 && (
        <div
          key={`${state.loading}-${category}`}
          className="content-swap mt-8 grid gap-5 sm:grid-cols-2 lg:gap-6"
        >
          {visibleRepos.map((repo, idx) => {
            const isFeatured = showFeaturedSpan && idx === 0;
            const stat = getRepoRatingStat(state.ratingsByRepo, repo.name);
            const hasRatings = stat && stat.count > 0;
            const approvedComments = getRepoComments(state.commentsByRepo, repo.name);
            const repoCategory = getRepoCategory(repo);

            return (
              <div
                key={repo.id}
                className={`min-w-0 ${isFeatured ? 'sm:col-span-2' : ''}`}
              >
                <TiltCard
                  className={`h-full ${isFeatured ? 'p-6 sm:p-8' : 'p-6 sm:p-7'}`}
                  contentClassName="flex flex-col"
                >
                  {/* Top badge row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        title={
                          repo.rankBreakdown
                            ? `Rank Score ${repo.rankScore}/100 — Complexity ${repo.rankBreakdown.complexity}, Rating ${repo.rankBreakdown.rating}, Stars ${repo.rankBreakdown.stars}, Completeness ${repo.rankBreakdown.completeness}`
                            : 'Ranked by engineering & community score'
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          repo.rankPosition === 1
                            ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                            : 'border border-indigo-200/80 bg-indigo-50/90 text-[#3730A3] dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-sky-200'
                        }`}
                      >
                        #{repo.rankPosition || idx + 1}
                        {typeof repo.rankScore === 'number' && (
                          <span className="opacity-85">· {repo.rankScore}</span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/8 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-slate-200">
                        {repoCategory}
                      </span>
                      {hasRatings && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/90 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-200">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300" />
                          {stat.avg.toFixed(1)} ({stat.count})
                        </span>
                      )}
                    </div>

                    {repo.language && (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {repo.language}
                      </span>
                    )}
                  </div>

                  <h2
                    className={`mt-4 break-words font-semibold text-[#0F172A] dark:text-white ${
                      isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl'
                    }`}
                  >
                    {repo.name}
                  </h2>

                  <p
                    className={`mt-2.5 flex-1 text-[15px] leading-[1.68] ${
                      repo.description === 'Description coming soon'
                        ? 'italic text-slate-500 dark:text-slate-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {repo.description}
                  </p>

                  {repo.topics?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {repo.topics.slice(0, 6).map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Cleaner cards: show approved comments ONLY when present */}
                  {approvedComments.length > 0 && (
                    <div className="mt-5 rounded-2xl border border-slate-900/6 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/50">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Approved Comments ({approvedComments.length})
                      </p>
                      <ul className="mt-2 space-y-2">
                        {approvedComments.slice(0, 2).map((c) => (
                          <li
                            key={c.id}
                            className="border-t border-slate-900/5 pt-2 first:border-t-0 first:pt-0 dark:border-slate-700/40"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                                {c.reviewer_name}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-amber-800 dark:text-amber-300">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300" />
                                {c.rating}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {c.comment}
                            </p>
                          </li>
                        ))}
                      </ul>
                      {approvedComments.length > 2 && (
                        <Link
                          to={`/reviews?project=${encodeURIComponent(repo.name)}`}
                          className="mt-2.5 inline-block text-xs font-semibold text-[#4F46E5] hover:underline dark:text-sky-300"
                        >
                          View all {approvedComments.length} comments
                        </Link>
                      )}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-slate-900/6 pt-3.5 text-xs text-slate-600 dark:border-slate-700/50 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Github className="h-3.5 w-3.5" />
                      {repo.githubStars} {repo.githubStars === 1 ? 'star' : 'stars'}
                    </span>
                    {repo.updatedAt && (
                      <span>
                        Updated{' '}
                        {new Date(repo.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <InteractiveButton
                      type="button"
                      variant="primary"
                      onClick={() => setInspectedRepo(repo)}
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      Inspect
                    </InteractiveButton>

                    <InteractiveButton
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      className="group min-h-[44px] px-4 py-2 text-sm"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                      <ArrowUpRight className="arrow-glide h-3.5 w-3.5" />
                    </InteractiveButton>

                    <InteractiveButton
                      to={`/reviews?project=${encodeURIComponent(repo.name)}`}
                      variant="secondary"
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      Rate
                    </InteractiveButton>

                    {repo.homepage && (
                      <InteractiveButton
                        href={repo.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                        className="min-h-[44px] px-4 py-2 text-sm"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Live
                      </InteractiveButton>
                    )}
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </div>
      )}

      {/* Viewport-centered Inspect modal (portal to document.body) */}
      <ProjectInspectModal
        repo={inspectedRepo}
        stat={inspectedRepo ? getRepoRatingStat(state.ratingsByRepo, inspectedRepo.name) : null}
        comments={inspectedRepo ? getRepoComments(state.commentsByRepo, inspectedRepo.name) : []}
        onClose={() => setInspectedRepo(null)}
      />
    </section>
  );
}
