import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabasePublicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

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
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return {
      reviews: [],
      error: 'Could not load reviews right now. Please try again shortly.',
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
 * Submit a new review (always inserted as pending; is_approved defaults to false).
 * IMPORTANT: Never chain .select() after .insert() under strict RLS.
 */
export async function submitReview({ targetType, repoName, reviewerName, rating, comment }) {
  if (!supabase) {
    return { ok: false, error: 'Database is not connected yet. Add Supabase keys in .env first.' };
  }

  const payload = {
    target_type: targetType,
    repo_name: targetType === 'project' ? repoName : null,
    reviewer_name: reviewerName.trim(),
    rating: Number(rating),
    comment: comment.trim(),
  };

  const { error } = await supabase.from('reviews').insert(payload);

  if (error) {
    return {
      ok: false,
      error: 'Could not submit your review. Please check your inputs and try again.',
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
    return { ok: false, error: 'Database is not connected yet. Add Supabase keys in .env first.' };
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
      error: 'Could not send your challenge. Please check your inputs and try again.',
    };
  }

  return { ok: true, error: null };
}
