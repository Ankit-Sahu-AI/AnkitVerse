import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ExternalLink,
  FolderGit2,
  Github,
  MessageSquarePlus,
  RefreshCw,
  Star,
} from 'lucide-react';
import { fetchPublicRepos, formatCacheAge, sortReposByWeightedRating } from '../lib/github.js';
import { fetchApprovedProjectComments, fetchProjectRatingStats } from '../lib/supabase.js';
import { PROFILE } from '../data/profile.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import Reveal from '../components/Reveal.jsx';

function ProjectSkeleton() {
  return (
    <div className="glass-card p-6 sm:p-7">
      <div className="h-5 w-36 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800" />
      <div className="mt-4 h-6 w-2/3 animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-800" />
      <div className="mt-3 h-4 w-full animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800/70" />
      <div className="mt-2 h-4 w-5/6 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800/70" />
      <div className="mt-6 h-11 w-36 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800" />
    </div>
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
            Automatically fetched from public GitHub repositories of{' '}
            <span className="font-semibold text-[#0F172A] dark:text-white">
              {PROFILE.githubUsername}
            </span>{' '}
            (excluding forks, archived repos, profile README, and portfolio source). Sorted by
            weighted visitor rating with a 15-minute cache to respect GitHub rate limits.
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
          {cacheAge && (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Updated {cacheAge}
              {state.source === 'cache' || state.source === 'stale-cache' ? ' (cached)' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Rate limit / error notice */}
      {state.error && (
        <div
          role="status"
          className="animate-fade-up mt-8 flex items-start gap-3 rounded-[20px] border border-amber-300/70 bg-amber-50/85 p-4 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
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

      {/* Empty state */}
      {!state.loading && state.repos.length === 0 && (
        <Reveal className="mt-10">
          <TiltCard className="p-8 text-center sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
              <FolderGit2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-[#0F172A] dark:text-white">
              {state.error ? 'Projects temporarily unavailable' : 'No public repositories found'}
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-[1.7] text-slate-600 dark:text-slate-300">
              {state.error
                ? 'Please try refreshing in a little while, or browse the GitHub profile directly.'
                : 'New public repositories under Ankit-Sahu-AI will appear here automatically once created.'}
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

      {/* Public repos grid */}
      {!state.loading && state.repos.length > 0 && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
          {state.repos.map((repo, idx) => {
            const stat =
              state.ratingsByRepo[repo.name] ||
              state.ratingsByRepo[repo.name.toLowerCase()] ||
              null;
            const hasRatings = stat && stat.count > 0;
            const approvedComments = state.commentsByRepo[repo.name] || [];

            return (
              <Reveal key={repo.id} delay={Math.min(idx * 65, 390)} className="min-w-0">
                <TiltCard className="h-full p-6 sm:p-7" contentClassName="flex flex-col">
                  {/* Top badge row: average rating + language */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-[#3730A3] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-sky-200">
                      <Star
                        className={`h-3.5 w-3.5 ${
                          hasRatings
                            ? 'fill-amber-400 text-amber-500 dark:fill-amber-300 dark:text-amber-300'
                            : ''
                        }`}
                      />
                      {hasRatings
                        ? `Avg ${stat.avg.toFixed(1)} / 5 (${stat.count})`
                        : 'No approved ratings yet'}
                    </span>

                    {repo.language && (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {repo.language}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 break-words text-xl font-semibold text-[#0F172A] dark:text-white">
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

                  {repo.topics.length > 0 && (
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

                  {/* Approved comments section */}
                  <div className="mt-5 rounded-2xl border border-slate-900/6 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-900/50">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Approved Comments ({approvedComments.length})
                    </p>
                    {approvedComments.length === 0 ? (
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        No approved comments yet.
                      </p>
                    ) : (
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
                              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-300">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-500 dark:fill-amber-300 dark:text-amber-300" />
                                {c.rating}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {c.comment}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                    {approvedComments.length > 2 && (
                      <Link
                        to={`/reviews?project=${encodeURIComponent(repo.name)}`}
                        className="mt-2.5 inline-block text-xs font-semibold text-[#4F46E5] hover:underline dark:text-sky-300"
                      >
                        View all {approvedComments.length} comments
                      </Link>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-900/6 pt-3.5 text-xs text-slate-600 dark:border-slate-700/50 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Github className="h-3.5 w-3.5" />
                      {repo.githubStars} GitHub {repo.githubStars === 1 ? 'star' : 'stars'}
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
                      to={`/reviews?project=${encodeURIComponent(repo.name)}`}
                      variant="primary"
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      Rate &amp; Comment
                    </InteractiveButton>

                    <InteractiveButton
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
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
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
