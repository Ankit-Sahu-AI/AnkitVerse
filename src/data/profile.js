/**
 * AnkitVerse public profile data.
 * Only verified public details provided by Ankit Sahu or fetched from GitHub API.
 * Privacy rule: Never include phone numbers, 12th percentage, or unverified links.
 * Rule: Never claim unconfirmed Kaiser AI features, fake stats, or guess repository URLs.
 */
export const PROFILE = {
  brand: 'AnkitVerse',
  name: 'Ankit Sahu',
  location: 'Haridwar, Uttarakhand, India',
  badge: "Haridwar, India • BCA ’29 • Open to Collab",
  heroHeadline: 'Building AI Agents & Python Tools from Android',
  tagline:
    '1st-year BCA student shipping multi-provider LLM agents, Python CLI utilities, and zero-dependency browser tools — phone-first on Android (Termux).',
  intro:
    'No laptop, no excuses: I build and ship modular Python & LLM workflows directly from Termux, including a 13-tool autonomous agent with 4-provider API fallback.',
  aboutIntro:
    'My path into AI engineering started with constraints. Without a laptop in my first year of BCA, I turned my Android phone into a full Linux-like dev environment with Termux and Pydroid 3. That limitation forced me to write lightweight, modular, dependency-lean code — from single-file browser compilers to resilient LLM agents designed to keep running on flaky mobile networks.',
  goalTitle: 'Long-Term Goal',
  goal:
    'Grow into an AI / LLM Engineer shipping reliable, evaluated agent systems — aiming to contribute to applied AI teams at companies like Google, Amazon, or Microsoft.',
  roadmapSpan: '2026–2029',
  githubUsername: 'Ankit-Sahu-AI',
  socials: {
    github: 'https://github.com/Ankit-Sahu-AI',
    instagram: 'https://instagram.com/ankit.codecraft',
    email: 'ankitsahupoco@gmail.com',
  },
  homeHighlights: [
    {
      title: 'Phone-First Builder',
      description:
        'Writing and running Python CLI workflows right from Android using Termux & Pydroid 3.',
    },
    {
      title: 'AI & LLM Tools',
      description:
        'Exploring prompt engineering and LLM APIs including Gemini, Groq, NVIDIA, and OpenRouter.',
    },
    {
      title: '2026–2029 Roadmap',
      description:
        'Building step by step from BCA foundations toward reliable AI and LLM engineering.',
    },
  ],
  workflowSteps: [
    {
      step: '01',
      title: 'Ideate & Scope',
      detail: 'Pick a focused CLI problem, study workflow, or AI automation task I can actually test daily.',
    },
    {
      step: '02',
      title: 'Code on Android',
      detail: 'Write modular Python, C, and web code right inside Termux and Pydroid 3 — no laptop required.',
    },
    {
      step: '03',
      title: 'Test & Debug',
      detail: 'Run scripts in the terminal, inspect edge cases, and keep scripts clean and readable.',
    },
    {
      step: '04',
      title: 'Ship to GitHub',
      detail: 'Push real repositories to GitHub and gather honest visitor feedback right on AnkitVerse.',
    },
  ],
  flagshipBuilds: [
    {
      name: 'Kaiser-AI-Termux-v1',
      label: 'Flagship Agent Framework',
      language: 'Python',
      summary:
        'Problem: mobile devs lack a lightweight AI agent resilient to API rate limits. Built a 9-module Python Plan → Act → Observe orchestrator in Termux with 4-provider cascading fallback and persistent Markdown memory.',
      verifiedPoints: [
        '4-provider LLM fallback (Gemini → Groq → NVIDIA → OpenRouter)',
        '13 built-in tools: files, shell, Python runner & local server',
        '/discover free-model lookup & /marathon 45-step build mode',
        'Termux:API battery, TTS, clipboard & getpass() safe keys',
      ],
      htmlUrl: 'https://github.com/Ankit-Sahu-AI/Kaiser-AI-Termux-v1',
      featured: true,
    },
    {
      name: 'GitHub-Auto-Publisher',
      label: 'AI Automation Utility',
      language: 'Python',
      summary:
        '24.7 KB Python CLI automating README/commit generation and repo creation via multi-model Gemini fallback and the GitHub REST API.',
      htmlUrl: 'https://github.com/Ankit-Sahu-AI/GitHub-Auto-Publisher',
      featured: false,
    },
    {
      name: 'Offline-C-Compiler',
      label: 'Zero-Dependency Web Tool',
      language: 'HTML',
      summary:
        'Single-file 418 KB HTML/CSS/JS offline C compiler & editor powered by JSCPP with syntax & error-line highlighting, scanf stdin, and auto-save.',
      htmlUrl: 'https://github.com/Ankit-Sahu-AI/Offline-C-Compiler',
      featured: false,
    },
    {
      name: 'CLI-News-and-Weather-Portal-AI-assisted',
      label: 'CLI Portal',
      language: 'Python',
      summary:
        'Terminal-based Python assistant delivering live city weather, top news headlines, and AI-summarized Wikipedia briefings.',
      htmlUrl: 'https://github.com/Ankit-Sahu-AI/CLI-News-and-Weather-Portal-AI-assisted',
      featured: false,
    },
  ],
  skillsUsing: [
    {
      name: 'Python Foundations',
      detail: 'Scripting, CLI tools, and modular code',
    },
    {
      name: 'LLM APIs & Prompt Engineering',
      detail: 'Google Gemini, Groq, and OpenRouter',
    },
    {
      name: 'Mobile Dev & Cloud Basics',
      detail: 'GitHub, Termux, Pydroid 3, Supabase (basic setup), and Google AI Studio',
    },
  ],
  skillsLearning: [
    {
      name: 'C Language',
      detail: 'For 1st-semester BCA coursework & exams',
    },
    {
      name: 'OOPs & DSA',
      detail: 'Object-Oriented Programming and Data Structures & Algorithms',
    },
    {
      name: 'Web & AI Engineering Stack',
      detail: 'React, TypeScript, Tailwind CSS, RAG & AI Engineering fundamentals',
    },
  ],
  education: [
    {
      degree: 'BCA (Bachelor of Computer Applications)',
      period: '2026–Present • 1st Year, 1st Semester',
      institution: 'Motherhood University, Roorkee',
    },
    {
      degree: 'Class 12th (Commerce)',
      period: '2026',
      institution: 'Uttarakhand State Board',
    },
  ],
  roadmap: [
    {
      phase: '2026 • Foundation',
      title: 'BCA 1st Year & Python CLI Workflow',
      detail:
        'Strengthening C language for semester exams, modular Python scripting, GitHub workflows, and building consistently from Android (Termux / Pydroid 3).',
      status: 'In Progress',
      milestones: [
        'Complete 1st-semester C language foundations and BCA coursework',
        'Build and maintain modular Python CLI utilities in Termux & Pydroid 3',
        'Experiment with Gemini, Groq, and OpenRouter APIs responsibly',
        'Keep every project documented and publicly versioned on GitHub',
      ],
    },
    {
      phase: '2027 • Core CS & Stack',
      title: 'OOPs, DSA & Modern Web Basics',
      detail:
        'Developing problem-solving fluency with OOPs and Data Structures & Algorithms while learning React, TypeScript, and Tailwind CSS.',
      status: 'Upcoming',
      milestones: [
        'Master Object-Oriented Programming concepts and clean code design',
        'Practice core Data Structures & Algorithms step by step',
        'Level up frontend fluency with React, TypeScript, and Tailwind CSS',
        'Ship small full-stack tools backed by Supabase basics',
      ],
    },
    {
      phase: '2028–2029 • AI Systems',
      title: 'RAG, LLM Systems & AI Engineering',
      detail:
        'Moving deeper into RAG, AI engineering fundamentals, and real-world LLM applications aimed at AI / LLM Engineer roles.',
      status: 'Target',
      milestones: [
        'Study Retrieval-Augmented Generation (RAG) and evaluation basics',
        'Design reliable, modular LLM applications and agent workflows',
        'Build portfolio-ready AI projects showcasing engineering fundamentals',
        'Prepare for AI / LLM Engineer roles at top tech teams',
      ],
    },
  ],
  challengeStarters: [
    {
      label: 'Termux CLI Utility',
      title: 'Lightweight Termux CLI utility in Python',
      details:
        'Build a clean Python command-line helper that runs smoothly inside Android Termux without heavy dependencies. Describe the input, output format, and edge cases you want handled.',
    },
    {
      label: 'Python Study Helper',
      title: 'BCA semester study & revision script',
      details:
        'Create a terminal quiz, flashcard, or C-syntax revision tool tailored for 1st-year BCA students studying directly on a phone.',
    },
    {
      label: 'AI Prompt Workflow',
      title: 'Gemini / Groq prompt automation script',
      details:
        'Suggest a focused single-purpose CLI workflow powered by an LLM API (such as summarizing notes, explaining code errors, or formatting study outlines).',
    },
    {
      label: 'File Automation',
      title: 'Automated folder & code organizer',
      details:
        'Design a safe Python script that organizes files, checks naming patterns, or prepares clean project folders ready for GitHub.',
    },
  ],
};

export const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Challenges', to: '/challenges' },
  { label: 'Contact', to: '/contact' },
];
