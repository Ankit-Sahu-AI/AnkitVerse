import { useEffect } from 'react';

const BASE_URL = 'https://ankitverse.vercel.app';

const ROUTE_META = {
  '/': {
    title: 'AnkitVerse — Ankit Sahu | AI Agents & Python Tools',
    description:
      '1st-year BCA student from Haridwar, India building multi-provider AI agents, Python CLI tools, and zero-dependency browser utilities from Android.',
  },
  '/about': {
    title: 'About — Ankit Sahu | AnkitVerse',
    description:
      'Origin story, BCA education, active vs. learning skills, and the 2026–2029 self-directed AI Engineering roadmap.',
  },
  '/projects': {
    title: 'Projects — Ankit Sahu | AnkitVerse',
    description:
      'Explore live-synced GitHub projects including Kaiser-AI-Termux-v1, Offline-C-Compiler, and GitHub-Auto-Publisher.',
  },
  '/reviews': {
    title: 'Visitor Reviews — AnkitVerse',
    description: 'Read approved visitor feedback and leave a 1–5 star rating for AnkitVerse or any public project.',
  },
  '/challenges': {
    title: 'Send a Challenge — AnkitVerse',
    description: 'Send a private Python CLI problem, automation idea, or AI workflow challenge directly to Ankit Sahu.',
  },
  '/contact': {
    title: 'Contact — Ankit Sahu | AnkitVerse',
    description: 'Reach Ankit Sahu on GitHub, Instagram, or email for AI/Python collaborations, OSS, and feedback.',
  },
};

export function usePageMeta(pathname) {
  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    const fullUrl = pathname === '/' ? `${BASE_URL}/` : `${BASE_URL}${pathname}`;
    if (canonical) canonical.setAttribute('href', fullUrl);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', fullUrl);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [pathname]);
}
