import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Floating calm BackToTop pill shown after scrolling past the hero fold.
 * Automatically lifts above the footer when near the bottom so it never
 * overlaps footer social icons at any viewport width.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [bottomOffset, setBottomOffset] = useState(20);

  useEffect(() => {
    const update = () => {
      setVisible(window.scrollY > 360);
      const footer = document.querySelector('footer');
      if (!footer) {
        setBottomOffset(20);
        return;
      }
      const rect = footer.getBoundingClientRect();
      const overlap = window.innerHeight - rect.top;
      setBottomOffset(overlap > 0 ? Math.round(overlap + 16) : 20);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      style={{ bottom: `${bottomOffset}px` }}
      className={`tap-press fixed right-5 z-40 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/90 px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-lg shadow-slate-900/10 backdrop-blur-xl transition-all duration-300 hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-100 dark:shadow-black/40 dark:hover:border-sky-400/50 dark:hover:text-sky-300 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-3 opacity-0 pointer-events-none'
      }`}
    >
      <ArrowUp className="h-3.5 w-3.5" />
      <span>Top</span>
    </button>
  );
}
