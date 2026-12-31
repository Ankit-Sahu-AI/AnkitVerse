import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
const supabaseUrl = /^https:\/\//i.test(rawSupabaseUrl) ? rawSupabaseUrl : '';
const supabasePublicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

if (import.meta.env.DEV && /sb_secret_|service_role/i.test(supabasePublicKey)) {
  console.warn('[Supabase] Never expose a secret/service_role key in frontend code.');
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublicKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null;

function formatSupabaseError(context, error, fallbackMessage) {
  if (import.meta.env.DEV) {
    console.error(`[Supabase:${context}]`, error);
  }
  const code = error?.code;
  const message = String(error?.message || '');

  if (code === 'PGRST205' || code === '42P01') {
    return import.meta.env.DEV
      ? 'Database tables are not set up yet. Please run supabase/schema.sql in Supabase SQL Editor.'
      : 'This feature is temporarily unavailable. Please try again later.';
  }
  if (code === '42501') {
    return import.meta.env.DEV
      ? 'Permission denied by database security policy (RLS). Please check supabase/schema.sql.'
      : 'Could not complete your request right now. Please try again later.';
  }
  if (code === '23514') {
    return 'Some fields did not meet validation rules. Please check your inputs and try again.';
  }
  if (/invalid api key|jwt/i.test(message)) {
    return import.meta.env.DEV
      ? 'Invalid Supabase API key. Please check VITE_SUPABASE_PUBLISHABLE_KEY.'
      : 'Submissions are temporarily offline. Please try again later.';
  }
  if (/failed to fetch|networkerror/i.test(message)) {
    return 'Could not reach the server right now. Please check your internet connection and try again.';
  }
  return fallbackMessage;
}

/**
 * Fetch publicly approved reviews only (RLS enforces is_approved = true).
 */
export async function fetchApprovedReviews() {
  if (!supabase) {
    return { reviews: [], error: null, configured: false };
  }

  const { data, error } = await supabase
    .from('reviews')
    .select('id, target_type, repo_name, reviewer_name, rating, comment, created_at')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return {
      reviews: [],
      error: formatSupabaseError(
        'fetchApprovedReviews',
        error,
        'Could not load reviews right now. Please try again shortly.'
      ),
      configured: true,
    };
  }

  return { reviews: data || [], error: null, configured: true };
}

/**
 * Fetch aggregated approved rating stats per GitHub repo.
 * Returns { [repoName]: { sum, count, avg } }.
 */
export async function fetchProjectRatingStats() {
  if (!supabase) {
    return { stats: {}, configured: false };
  }

  const { data, error } = await supabase
    .from('project_rating_stats')
    .select('repo_name, rating_count, rating_sum, avg_rating');

  if (error || !Array.isArray(data)) {
    if (error) {
      console.error('[Supabase:fetchProjectRatingStats]', error);
    }
    return { stats: {}, configured: true };
  }

  const stats = {};
  for (const row of data) {
    if (!row.repo_name) continue;
    stats[row.repo_name] = {
      count: Number(row.rating_count) || 0,
      sum: Number(row.rating_sum) || 0,
      avg: Number(row.avg_rating) || 0,
    };
  }

  return { stats, configured: true };
}

/**
 * Fetch approved comments for project cards grouped by repo_name.
 * Returns { [repoName]: Array<review> }.
 */
export async function fetchApprovedProjectComments() {
  if (!supabase) {
    return { commentsByRepo: {}, configured: false };
  }

  const { data, error } = await supabase
    .from('reviews')
    .select('id, repo_name, reviewer_name, rating, comment, created_at')
    .eq('target_type', 'project')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error || !Array.isArray(data)) {
    if (error) {
      console.error('[Supabase:fetchApprovedProjectComments]', error);
    }
    return { commentsByRepo: {}, configured: true };
  }

  const commentsByRepo = {};
  for (const row of data) {
    if (!row.repo_name) continue;
    if (!commentsByRepo[row.repo_name]) {
      commentsByRepo[row.repo_name] = [];
    }
    commentsByRepo[row.repo_name].push(row);
  }

  return { commentsByRepo, configured: true };
}

/**
 * Submit a new review (stored pending moderation under RLS default is_approved = false).
 * IMPORTANT: Never chain .select() after .insert() under strict column grants.
 */
export async function submitReview({ targetType, repoName, reviewerName, rating, comment }) {
  if (!supabase) {
    return { ok: false, error: 'Reviews are temporarily offline. Please try again later.' };
  }

  const payload = {
    target_type: targetType,
    repo_name: targetType === 'project' ? repoName.trim() : null,
    reviewer_name: reviewerName.trim(),
    rating: Number(rating),
    comment: comment.trim(),
  };

  const { error } = await supabase.from('reviews').insert(payload);

  if (error) {
    return {
      ok: false,
      error: formatSupabaseError(
        'submitReview',
        error,
        'Could not submit your review. Please check your inputs and try again.'
      ),
    };
  }

  return { ok: true, error: null };
}

/**
 * Submit a private challenge (write-only for public visitors under RLS).
 * IMPORTANT: Never chain .select() after .insert() because anon has NO SELECT access.
 */
export async function submitChallenge({ visitorName, contactInfo, taskTitle, taskDetails }) {
  if (!supabase) {
    return { ok: false, error: 'Challenge submissions are temporarily offline. Please try again later.' };
  }

  const payload = {
    visitor_name: visitorName.trim(),
    contact_info: contactInfo.trim(),
    task_title: taskTitle.trim(),
    task_details: taskDetails.trim(),
  };

  const { error } = await supabase.from('challenges').insert(payload);

  if (error) {
    return {
      ok: false,
      error: formatSupabaseError(
        'submitChallenge',
        error,
        'Could not send your challenge. Please check your inputs and try again.'
      ),
    };
  }

  return { ok: true, error: null };
}
