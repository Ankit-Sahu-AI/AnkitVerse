const GITHUB_USERNAME = 'Ankit-Sahu-AI';
const GITHUB_REPOS_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`;
const LEGACY_CACHE_KEYS = ['ankitverse_github_showcase_v1', 'ankitverse_github_showcase_v2'];
const CACHE_KEY = 'ankitverse_github_repos_v3';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

// Excluded profile & portfolio repos (case-insensitive)
const EXCLUDED_REPOS = new Set(['ankit-sahu-ai', 'ankit-portfolio']);

// Deterministic tie-break order (new repos go after these)
export const PREFERRED_REPO_ORDER = [
  'Kaiser-AI-Termux-v1',
  'GitHub-Auto-Publisher',
  'Offline-C-Compiler',
  'CLI-News-and-Weather-Portal-AI-assisted',
  'Python-Practice-Hub',
  'Coding-Practice-Hub',
  'python-cli-calculator',
  'Number-Guessing-Game',
];

const PREFERRED_ORDER_MAP = new Map(
  PREFERRED_REPO_ORDER.map((name, index) => [name.toLowerCase(), index])
);

const PRIOR_MEAN = 3;
const PRIOR_WEIGHT = 3;

/**
 * Bayesian weighted visitor rating:
 * (sum of approved ratings + 3 * 3) / (rating count + 3)
 */
export function computeWeightedRating(ratingSum = 0, ratingCount = 0) {
  const safeSum = Number.isFinite(ratingSum) && ratingSum > 0 ? ratingSum : 0;
  const safeCount = Number.isFinite(ratingCount) && ratingCount > 0 ? ratingCount : 0;
  return (safeSum + PRIOR_MEAN * PRIOR_WEIGHT) / (safeCount + PRIOR_WEIGHT);
}

/**
 * Sort repos by weighted visitor rating (desc), then PREFERRED_REPO_ORDER,
 * placing any newly added repos after the preferred list (newest updated first).
 * @param {Array} repos
 * @param {Record<string, { sum: number, count: number }>} ratingsByRepo
 */
export function sortReposByWeightedRating(repos, ratingsByRepo = {}) {
  return [...repos].sort((a, b) => {
    const statA = ratingsByRepo[a.name] || ratingsByRepo[a.name.toLowerCase()] || { sum: 0, count: 0 };
    const statB = ratingsByRepo[b.name] || ratingsByRepo[b.name.toLowerCase()] || { sum: 0, count: 0 };

    const scoreA = computeWeightedRating(statA.sum, statA.count);
    const scoreB = computeWeightedRating(statB.sum, statB.count);
    if (Math.abs(scoreB - scoreA) > 1e-9) {
      return scoreB - scoreA;
    }

    const rankA = PREFERRED_ORDER_MAP.has(a.name.toLowerCase())
      ? PREFERRED_ORDER_MAP.get(a.name.toLowerCase())
      : Number.POSITIVE_INFINITY;
    const rankB = PREFERRED_ORDER_MAP.has(b.name.toLowerCase())
      ? PREFERRED_ORDER_MAP.get(b.name.toLowerCase())
      : Number.POSITIVE_INFINITY;

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    // Both are new repos outside the preferred list: newest updated first, then alphabetical
    const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    if (timeB !== timeA) {
      return timeB - timeA;
    }

    return a.name.localeCompare(b.name);
  });
}

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const candidate = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
  return isSafeHttpUrl(candidate) ? candidate : null;
}

function readCache() {
  try {
    LEGACY_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.fetchedAt !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function formatResetTime(resetHeader) {
  const epochSeconds = Number(resetHeader);
  if (!Number.isFinite(epochSeconds) || epochSeconds <= 0) return null;
  const date = new Date(epochSeconds * 1000);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Fetches all public GitHub repositories for Ankit-Sahu-AI with NO PAT / NO secret keys.
 * - Excludes "Ankit-Sahu-AI" and "ankit-portfolio"
 * - Skips forks and archived repositories
 * - Uses only exact links returned by the GitHub API (never guesses URLs)
 * - Caches results in localStorage (15 min TTL)
 * - Gracefully handles GitHub API rate limits (403/429) and network errors
 */
export async function fetchPublicRepos({ forceRefresh = false } = {}) {
  const cached = readCache();
  const isCacheFresh = cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS;

  if (isCacheFresh && !forceRefresh) {
    return {
      repos: sortReposByWeightedRating(cached.repos),
      fetchedAt: cached.fetchedAt,
      source: 'cache',
      rateLimited: false,
      resetTime: null,
      error: null,
    };
  }

  try {
    const response = await fetch(GITHUB_REPOS_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    const remaining = response.headers.get('x-ratelimit-remaining');
    const resetHeader = response.headers.get('x-ratelimit-reset');
    const isRateLimited =
      response.status === 429 || (response.status === 403 && remaining === '0');

    if (isRateLimited) {
      const resetTime = formatResetTime(resetHeader);
      return {
        repos: cached ? sortReposByWeightedRating(cached.repos) : [],
        fetchedAt: cached ? cached.fetchedAt : null,
        source: cached ? 'stale-cache' : 'none',
        rateLimited: true,
        resetTime,
        error: cached
          ? `GitHub rate limit reached. Showing cached projects${resetTime ? ` (resets around ${resetTime})` : ''}.`
          : `GitHub rate limit reached right now. Please try again${resetTime ? ` after ${resetTime}` : ' in a little while'}.`,
      };
    }

    if (!response.ok) {
      throw new Error(`GitHub API responded with status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected response format from GitHub API');
    }

    const filtered = data
      .filter(
        (repo) =>
          !repo.private &&
          !repo.fork &&
          !repo.archived &&
          !EXCLUDED_REPOS.has(String(repo.name || '').toLowerCase())
      )
      .map((repo) => {
        const rawDesc = typeof repo.description === 'string' ? repo.description.trim() : '';
        return {
          id: repo.id,
          name: repo.name,
          description: rawDesc || 'Description coming soon',
          htmlUrl: isSafeHttpUrl(repo.html_url) ? repo.html_url : null,
          homepage: normalizeUrl(repo.homepage),
          language: repo.language || null,
          topics: Array.isArray(repo.topics) ? repo.topics : [],
          githubStars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
          updatedAt: repo.updated_at || null,
        };
      })
      .filter((repo) => repo.htmlUrl !== null);

    const sortedRepos = sortReposByWeightedRating(filtered);
    const payload = { repos: sortedRepos, fetchedAt: Date.now() };
    writeCache(payload);

    return {
      repos: sortedRepos,
      fetchedAt: payload.fetchedAt,
      source: 'network',
      rateLimited: false,
      resetTime: null,
      error: null,
    };
  } catch {
    return {
      repos: cached ? sortReposByWeightedRating(cached.repos) : [],
      fetchedAt: cached ? cached.fetchedAt : null,
      source: cached ? 'stale-cache' : 'none',
      rateLimited: false,
      resetTime: null,
      error: cached
        ? 'Could not reach GitHub right now. Showing your cached projects.'
        : 'Could not load projects from GitHub right now. Please check your connection and try again.',
    };
  }
}

export function formatCacheAge(timestamp) {
  if (!timestamp) return null;
  const diffMin = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
  if (diffMin < 1) return 'just now';
  if (diffMin === 1) return '1 min ago';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  return diffHr === 1 ? '1 hr ago' : `${diffHr} hrs ago`;
}
