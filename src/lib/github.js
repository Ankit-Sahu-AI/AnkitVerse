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

/**
 * Verified public GitHub API snapshot (fetched via GitHub API for Ankit-Sahu-AI).
 * Used strictly as a fallback when GitHub is rate-limited or offline and no
 * local cache is available. Zero fabricated repos, links, or stats.
 */
export const VERIFIED_REPO_SNAPSHOT = [
  {
    id: 'snap-kaiser-ai-termux-v1',
    name: 'Kaiser-AI-Termux-v1',
    description:
      'A modular, zero-crash autonomous AI agent framework built for Android Termux with multi-provider fallback and persistent memory.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/Kaiser-AI-Termux-v1',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 1,
    updatedAt: '2026-12-19T08:17:41Z',
  },
  {
    id: 'snap-github-auto-publisher',
    name: 'GitHub-Auto-Publisher',
    description:
      'A Python utility to automatically publish code files and projects to GitHub using the Gemini AI API.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/GitHub-Auto-Publisher',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-11-27T14:05:22Z',
  },
  {
    id: 'snap-offline-c-compiler',
    name: 'Offline-C-Compiler',
    description:
      'A single-file, zero-dependency offline C compiler and code editor that runs directly in the browser using an embedded JSCPP interpreter.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/Offline-C-Compiler',
    homepage: null,
    language: 'HTML',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-12-13T15:00:57Z',
  },
  {
    id: 'snap-cli-news-weather',
    name: 'CLI-News-and-Weather-Portal-AI-assisted',
    description:
      'Terminal-based Python assistant delivering live city weather, top news headlines, and AI-summarized Wikipedia briefings.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/CLI-News-and-Weather-Portal-AI-assisted',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-11-13T06:01:51Z',
  },
  {
    id: 'snap-python-practice-hub',
    name: 'Python-Practice-Hub',
    description:
      'Structured collection of Python exercises and foundational scripts built while learning core programming concepts.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/Python-Practice-Hub',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-11-10T16:45:33Z',
  },
  {
    id: 'snap-coding-practice-hub',
    name: 'Coding-Practice-Hub',
    description: 'My coding practice repository',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/Coding-Practice-Hub',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-11-27T14:19:22Z',
  },
  {
    id: 'snap-python-cli-calculator',
    name: 'python-cli-calculator',
    description:
      'A simple command-line interface calculator that evaluates mathematical expressions dynamically with error handling.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/python-cli-calculator',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-11-24T10:32:08Z',
  },
  {
    id: 'snap-number-guessing-game',
    name: 'Number-Guessing-Game',
    description: 'A simple number guessing game in python.',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/Number-Guessing-Game',
    homepage: null,
    language: 'Python',
    topics: [],
    githubStars: 0,
    updatedAt: '2026-10-29T19:38:27Z',
  },
  {
    id: 'snap-ankitverse',
    name: 'AnkitVerse',
    description:
      'Canonical source for AnkitVerse — personal website of Ankit Sahu (Calm Intelligence design).',
    htmlUrl: 'https://github.com/Ankit-Sahu-AI/AnkitVerse',
    homepage: 'https://ankitverse.vercel.app',
    language: 'JavaScript',
    topics: [],
    githubStars: 1,
    updatedAt: '2026-12-29T12:13:51Z',
  },
];

export const REPO_CATEGORIES = ['All', 'AI & Agents', 'CLI & Python', 'Web Tools', 'Practice'];

export function getRepoCategory(repo) {
  const name = String(repo?.name || '').toLowerCase();
  const desc = String(repo?.description || '').toLowerCase();
  const lang = String(repo?.language || '').toLowerCase();
  const combined = `${name} ${desc}`;

  if (
    name.includes('kaiser') ||
    name.includes('auto-publisher') ||
    combined.includes('ai agent') ||
    combined.includes('gemini') ||
    combined.includes('llm')
  ) {
    return 'AI & Agents';
  }
  if (name.includes('practice') || name.includes('guessing')) {
    return 'Practice';
  }
  if (lang === 'html' || lang === 'javascript' || lang === 'typescript' || name.includes('ankitverse') || name.includes('compiler')) {
    return 'Web Tools';
  }
  return 'CLI & Python';
}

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

const CATEGORY_COMPLEXITY_SCORE = {
  'AI & Agents': 36,
  'Web Tools': 22,
  'CLI & Python': 16,
  Practice: 4,
};

/**
 * Computes a deterministic 0–100 engineering & community rank score.
 * Intentionally ignores upload/update time so the highest-impact projects
 * always appear first (Top → Low rank).
 */
export function computeProjectRank(repo, ratingStat = null) {
  const category = getRepoCategory(repo);
  const complexity = CATEGORY_COMPLEXITY_SCORE[category] ?? 12;

  const stars = typeof repo?.githubStars === 'number' && repo.githubStars > 0 ? repo.githubStars : 0;
  const starScore = Math.min(18, stars * 6);

  const count = Number(ratingStat?.count) || 0;
  const sum = Number(ratingStat?.sum) || 0;
  const weighted = computeWeightedRating(sum, count);
  // Rated projects earn quality (0–20) + confidence boost (0–8); unrated keep an 8-pt prior.
  const ratingScore = count > 0 ? (weighted / 5) * 20 + Math.min(8, count * 4) : 8;

  const hasLiveDemo = Boolean(repo?.homepage);
  const topicsCount = Array.isArray(repo?.topics) ? repo.topics.length : 0;
  const descLen = typeof repo?.description === 'string' ? repo.description.trim().length : 0;
  const completeness =
    (hasLiveDemo ? 8 : 0) +
    Math.min(6, topicsCount * 1.5) +
    (descLen >= 45 ? 6 : descLen >= 20 ? 3 : 0);

  const total = Math.round(Math.min(100, complexity + starScore + ratingScore + completeness));

  return {
    total,
    breakdown: {
      complexity: Math.round(complexity),
      rating: Math.round(ratingScore),
      stars: Math.round(starScore),
      completeness: Math.round(completeness),
    },
  };
}

/**
 * Ranks projects strictly Top → Low by computed rankScore (NO upload-time ordering).
 * Enriches each returned item with { rankScore, rankPosition, rankBreakdown }.
 */
export function rankProjects(repos, ratingsByRepo = {}) {
  const scored = repos.map((repo) => {
    const stat =
      ratingsByRepo[repo.name] || ratingsByRepo[String(repo.name || '').toLowerCase()] || null;
    const { total, breakdown } = computeProjectRank(repo, stat);
    return {
      ...repo,
      rankScore: total,
      rankBreakdown: breakdown,
      _ratingCount: Number(stat?.count) || 0,
      _stars: Number(repo?.githubStars) || 0,
    };
  });

  scored.sort((a, b) => {
    if (b.rankScore !== a.rankScore) return b.rankScore - a.rankScore;
    if (b._ratingCount !== a._ratingCount) return b._ratingCount - a._ratingCount;
    if (b._stars !== a._stars) return b._stars - a._stars;
    const prefA = PREFERRED_ORDER_MAP.has(String(a.name || '').toLowerCase())
      ? PREFERRED_ORDER_MAP.get(String(a.name || '').toLowerCase())
      : Number.POSITIVE_INFINITY;
    const prefB = PREFERRED_ORDER_MAP.has(String(b.name || '').toLowerCase())
      ? PREFERRED_ORDER_MAP.get(String(b.name || '').toLowerCase())
      : Number.POSITIVE_INFINITY;
    if (prefA !== prefB) return prefA - prefB;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  return scored.map(({ _ratingCount, _stars, ...repo }, idx) => ({
    ...repo,
    rankPosition: idx + 1,
  }));
}

/**
 * Backward-compatible alias that now delegates to rankProjects().
 */
export function sortReposByWeightedRating(repos, ratingsByRepo = {}) {
  return rankProjects(repos, ratingsByRepo);
}

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const candidate = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const parsed = new URL(candidate);
    if (parsed.username || parsed.password) return false;
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return isSafeHttpUrl(candidate) ? candidate : null;
}

const SNAPSHOT_DESC_MAP = new Map(
  VERIFIED_REPO_SNAPSHOT.map((r) => [r.name.toLowerCase(), r.description])
);

function sanitizeRepoList(list) {
  return list
    .filter((repo) => repo && typeof repo.name === 'string' && isSafeHttpUrl(repo.htmlUrl))
    .map((repo) => ({
      ...repo,
      htmlUrl: normalizeUrl(repo.htmlUrl),
      homepage: normalizeUrl(repo.homepage),
      topics: Array.isArray(repo.topics) ? repo.topics.filter((t) => typeof t === 'string') : [],
      description:
        repo.description && repo.description !== 'Description coming soon'
          ? repo.description
          : SNAPSHOT_DESC_MAP.get(repo.name.toLowerCase()) || 'Public GitHub repository.',
    }))
    .filter((repo) => repo.htmlUrl !== null);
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
    return { ...parsed, repos: sanitizeRepoList(parsed.repos) };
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
 */
export async function fetchPublicRepos({ forceRefresh = false } = {}) {
  const cached = readCache();
  const isCacheFresh = cached && cached.repos.length > 0 && Date.now() - cached.fetchedAt < CACHE_TTL_MS;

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

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

  try {
    const response = await fetch(GITHUB_REPOS_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller?.signal,
    });

    const remaining = response.headers.get('x-ratelimit-remaining');
    const resetHeader = response.headers.get('x-ratelimit-reset');
    const isRateLimited =
      response.status === 429 || (response.status === 403 && remaining === '0');

    if (isRateLimited) {
      const resetTime = formatResetTime(resetHeader);
      const fallbackRepos =
        cached && cached.repos.length > 0 ? cached.repos : VERIFIED_REPO_SNAPSHOT;
      const source = cached && cached.repos.length > 0 ? 'stale-cache' : 'snapshot';
      return {
        repos: sortReposByWeightedRating(fallbackRepos),
        fetchedAt: cached ? cached.fetchedAt : null,
        source,
        rateLimited: true,
        resetTime,
        error:
          source === 'stale-cache'
            ? `GitHub rate limit reached. Showing cached projects${resetTime ? ` (resets around ${resetTime})` : ''}.`
            : `GitHub rate limit reached. Showing an offline snapshot${resetTime ? ` (live API resets around ${resetTime})` : ''}.`,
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
          description:
            rawDesc ||
            SNAPSHOT_DESC_MAP.get(String(repo.name || '').toLowerCase()) ||
            'Public GitHub repository.',
          htmlUrl: normalizeUrl(repo.html_url),
          homepage: normalizeUrl(repo.homepage),
          language: repo.language || null,
          topics: Array.isArray(repo.topics)
            ? repo.topics.filter((t) => typeof t === 'string')
            : [],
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
    const fallbackRepos =
      cached && cached.repos.length > 0 ? cached.repos : VERIFIED_REPO_SNAPSHOT;
    const source = cached && cached.repos.length > 0 ? 'stale-cache' : 'snapshot';
    return {
      repos: sortReposByWeightedRating(fallbackRepos),
      fetchedAt: cached ? cached.fetchedAt : null,
      source,
      rateLimited: false,
      resetTime: null,
      error:
        source === 'stale-cache'
          ? 'Could not reach GitHub right now. Showing your cached projects.'
          : 'Could not reach GitHub right now. Showing an offline snapshot.',
    };
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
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
