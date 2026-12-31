import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquareHeart,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  fetchApprovedReviews,
  isSupabaseConfigured,
  submitReview,
} from '../lib/supabase.js';
import { fetchPublicRepos } from '../lib/github.js';
import { getCooldownRemainingSec, markSubmitted } from '../lib/cooldown.js';
import TiltCard from '../components/TiltCard.jsx';
import InteractiveButton from '../components/InteractiveButton.jsx';
import StarPicker from '../components/StarPicker.jsx';
import Reveal from '../components/Reveal.jsx';

const COOLDOWN_KEY = 'ankitverse_review_cooldown';

function ReviewSkeleton() {
  return (
    <div className="glass-card min-h-[146px] p-6" aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded-md bg-slate-200/85 dark:bg-slate-800" />
          <div className="h-3 w-24 animate-pulse rounded-md bg-slate-200/65 dark:bg-slate-800/70" />
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className="h-4 w-4 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800"
            />
          ))}
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-full animate-pulse rounded-md bg-slate-200/70 dark:bg-slate-800/75" />
        <div className="h-3.5 w-4/5 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800/65" />
      </div>
      <div className="mt-4 h-3 w-20 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800/65" />
    </div>
  );
}

function validateReview({ reviewerName, targetType, repoName, rating, comment }) {
  const name = reviewerName.trim();
  const text = comment.trim();
  if (name.length < 2 || name.length > 60) {
    return 'Please enter your name (2 to 60 characters).';
  }
  if (targetType === 'project' && (!repoName || !/^[A-Za-z0-9._-]+$/.test(repoName))) {
    return 'Please select a valid project.';
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'Please select a star rating from 1 to 5.';
  }
  if (text.length < 5 || text.length > 600) {
    return 'Please write a short comment (5 to 600 characters).';
  }
  return null;
}

export default function Reviews() {
  const [searchParams] = useSearchParams();
  const requestedProject = searchParams.get('project')?.trim() || '';
  const hasValidRequestedProject =
    requestedProject && /^[A-Za-z0-9._-]+$/.test(requestedProject);

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [filter, setFilter] = useState(hasValidRequestedProject ? 'project' : 'all'); // 'all' | 'site' | 'project'
  const [repoOptions, setRepoOptions] = useState([]);

  // Form state
  const [reviewerName, setReviewerName] = useState('');
  const [targetType, setTargetType] = useState(hasValidRequestedProject ? 'project' : 'site');
  const [repoName, setRepoName] = useState(hasValidRequestedProject ? requestedProject : '');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [reviewsRes, reposRes] = await Promise.all([
        fetchApprovedReviews(),
        fetchPublicRepos(),
      ]);
      if (!active) return;
      setReviews(reviewsRes.reviews);
      setLoadError(reviewsRes.error);
      setLoadingReviews(false);
      setRepoOptions(reposRes.repos || []);
      if (reposRes.repos?.length > 0) {
        const matched =
          hasValidRequestedProject &&
          reposRes.repos.find((r) => r.name.toLowerCase() === requestedProject.toLowerCase());
        setRepoName(matched ? matched.name : reposRes.repos[0].name);
      }
    })();
    return () => {
      active = false;
    };
  }, [hasValidRequestedProject, requestedProject]);

  useEffect(() => {
    if (hasValidRequestedProject && repoOptions.some((r) => r.name.toLowerCase() === requestedProject.toLowerCase())) {
      setTargetType('project');
      setFilter('project');
      const matched = repoOptions.find(
        (r) => r.name.toLowerCase() === requestedProject.toLowerCase()
      );
      if (matched) setRepoName(matched.name);
    }
  }, [hasValidRequestedProject, requestedProject, repoOptions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setSubmitted(false);

    // Honeypot trap: bots fill hidden fields; silently fake success
    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    const cooldownSec = getCooldownRemainingSec(COOLDOWN_KEY);
    if (cooldownSec > 0) {
      setFormError(`Please wait ${cooldownSec}s before submitting another review.`);
      return;
    }

    const validationError = validateReview({
      reviewerName,
      targetType,
      repoName,
      rating,
      comment,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    const result = await submitReview({
      targetType,
      repoName,
      reviewerName,
      rating,
      comment,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    markSubmitted(COOLDOWN_KEY);
    setReviewerName('');
    setRating(0);
    setComment('');
    setSubmitted(true);
    const refreshed = await fetchApprovedReviews();
    if (!refreshed.error) {
      setReviews(refreshed.reviews);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (filter === 'all') return true;
    return r.target_type === filter;
  });

  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-24">
      {/* Header */}
      <div className="max-w-2xl">
        <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#3730A3] shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-sky-200">
          <MessageSquareHeart className="h-3.5 w-3.5" />
          Honest Feedback
        </div>

        <h1 className="animate-fade-up-delay-1 mt-5 text-3xl font-bold leading-tight text-[#0F172A] sm:text-5xl dark:text-white">
          Visitor <span className="brand-gradient-text">Reviews</span>
        </h1>

        <p className="animate-fade-up-delay-2 mt-4 text-[15px] leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
          Share a 1–5 star rating and feedback for AnkitVerse or any public project. Reviews are reviewed before publishing to keep the feed authentic and spam-free.
        </p>
      </div>

      {/* Main grid: Form + Approved reviews */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Review Submission Form */}
        <Reveal className="lg:col-span-5">
          <TiltCard as="div" interactive={false} className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A] dark:text-white">
              Leave a Review
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-[#4F46E5] dark:text-sky-300" />
              Moderated before publishing to prevent spam.
            </p>

            {!isSupabaseConfigured && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/85 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                <span>
                  Reviews are temporarily offline. You can email feedback directly to ankitsahupoco@gmail.com.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {/* Hidden honeypot field (spam trap) */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="review-website">Website</label>
                <input
                  id="review-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Target toggle */}
              <div>
                <span className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  Review for
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border border-slate-900/8 bg-white/60 p-1 dark:border-slate-700/60 dark:bg-slate-900/60">
                  {[
                    { value: 'site', label: 'Website' },
                    { value: 'project', label: 'Project' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={targetType === opt.value}
                      onClick={() => setTargetType(opt.value)}
                      className={`tap-press min-h-[40px] cursor-pointer rounded-xl text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                        targetType === opt.value
                          ? 'bg-indigo-50 text-[#3730A3] ring-1 ring-indigo-500/18 dark:bg-indigo-500/20 dark:text-sky-200'
                          : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {targetType === 'project' && (
                <div>
                  <label
                    htmlFor="review-repo"
                    className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Select Project
                  </label>
                  <select
                    id="review-repo"
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    disabled={repoOptions.length === 0}
                    className="input-calm mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-400/70 bg-white/90 px-4 text-base text-[#0F172A] sm:text-sm dark:border-slate-500/80 dark:bg-slate-900/80 dark:text-slate-100"
                  >
                    {repoOptions.length === 0 ? (
                      <option value="">Projects loading or unavailable</option>
                    ) : (
                      repoOptions.map((repo) => (
                        <option key={repo.id} value={repo.name}>
                          {repo.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="review-name"
                  className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  placeholder="Enter your name"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="input-calm mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-400/70 bg-white/90 px-4 text-base text-[#0F172A] placeholder:text-slate-500 sm:text-sm dark:border-slate-500/80 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  Rating
                </span>
                <div className="mt-1">
                  <StarPicker value={rating} onChange={setRating} disabled={submitting} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="review-comment"
                    className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Comment
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    min 5 · {comment.trim().length}/600
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  rows={4}
                  maxLength={600}
                  placeholder="Write honest feedback..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="input-calm mt-1.5 w-full resize-y rounded-2xl border border-slate-400/70 bg-white/90 px-4 py-3 text-base leading-relaxed text-[#0F172A] placeholder:text-slate-500 sm:text-sm dark:border-slate-500/80 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {submitted && (
                <div
                  role="status"
                  className="animate-success-pop flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                >
                  <CheckCircle2 className="animate-check-burst mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Thank you! Your review has been submitted and is pending moderation.
                  </span>
                </div>
              )}

              <InteractiveButton
                type="submit"
                variant="primary"
                disabled={submitting || !isSupabaseConfigured}
                className="w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Review'}
              </InteractiveButton>
            </form>
          </TiltCard>
        </Reveal>

        {/* Approved Reviews Feed */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#0F172A] dark:text-white">
              Published Reviews
            </h2>

            <div className="inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 p-1 dark:border-slate-700/60 dark:bg-slate-900/70">
              {[
                { key: 'all', label: 'All' },
                { key: 'site', label: 'Website' },
                { key: 'project', label: 'Projects' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={filter === tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`tap-press min-h-[42px] cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                    filter === tab.key
                      ? 'bg-indigo-50 text-[#3730A3] ring-1 ring-indigo-500/18 dark:bg-indigo-500/20 dark:text-sky-200'
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loadError && (
            <div role="alert" className="mt-4 rounded-2xl border border-amber-300/70 bg-amber-50/85 p-4 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
              {loadError}
            </div>
          )}

          <div className="mt-5 min-h-[260px]" aria-busy={loadingReviews}>
            {loadingReviews ? (
              <div className="space-y-4">
                <ReviewSkeleton />
                <ReviewSkeleton />
              </div>
            ) : filteredReviews.length === 0 ? (
              <div key={`empty-${filter}`} className="content-swap">
                <TiltCard className="p-8 text-center sm:p-10">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/12 to-sky-400/18 text-[#4F46E5] dark:from-indigo-400/20 dark:to-sky-400/20 dark:text-[#7DD3FC]">
                    <Star className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#0F172A] dark:text-white">
                    No reviews yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Be the first to leave honest feedback for AnkitVerse or any public project.
                  </p>
                </TiltCard>
              </div>
            ) : (
              <div key={`list-${filter}`} className="content-swap space-y-4">
                {filteredReviews.map((review) => (
                  <TiltCard key={review.id} className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0F172A] dark:text-white">
                          {review.reviewer_name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {review.target_type === 'project' && review.repo_name
                            ? `Project: ${review.repo_name}`
                            : 'AnkitVerse Website'}
                        </p>
                      </div>

                      <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${
                              s <= review.rating
                                ? 'fill-amber-400 text-amber-700 dark:fill-amber-300 dark:text-amber-300'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-3 text-[15px] leading-[1.68] text-slate-600 dark:text-slate-300">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(review.created_at).toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
