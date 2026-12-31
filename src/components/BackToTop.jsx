import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Floating calm BackToTop pill shown after scrolling past the hero fold.
 * - rAF-throttled scroll reads (zero layout thrash)
 * - Automatically lifts above the footer AND hides while typing in an input
 * - Smaller icon-only pill on narrow phones so it never covers card text/buttons
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [bottomOffset, setBottomOffset] = useState(20);
  const [inputFocused, setInputFocused] = useState(false);
  const rafRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
    const update = () => {
      rafRef.current = null;
      const shouldShow = window.scrollY > 420;
      setVisible(shouldShow);
      const footer = footerRef.current || document.querySelector('footer');
      if (footer) {
        footerRef.current = footer;
        const rect = footer.getBoundingClientRect();
        const overlap = window.innerHeight - rect.top;
        setBottomOffset(overlap > 0 ? Math.round(overlap + 16) : 20);
      } else {
        setBottomOffset(20);
      }
    };

    const scheduleUpdate = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(update);
    };

    const isTextField = (el) =>
      el instanceof HTMLElement &&
      (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');

    const onFocusIn = (e) => {
      if (isTextField(e.target)) setInputFocused(true);
    };
    const onFocusOut = (e) => {
      if (isTextField(e.target)) setInputFocused(false);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const show = visible && !inputFocused;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      style={{ transform: show ? `translate3d(0, -${bottomOffset - 20}px, 0)` : 'translate3d(0, 12px, 0)' }}
      className={`tap-press fixed bottom-5 right-4 z-40 inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-900/12 bg-white/95 px-0 text-xs font-semibold text-[#0F172A] shadow-lg shadow-slate-900/12 backdrop-blur-xl transition-[transform,opacity,border-color,color] duration-200 hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] sm:right-5 sm:px-4 dark:border-slate-700/80 dark:bg-slate-900/95 dark:text-slate-100 dark:shadow-black/45 dark:hover:border-sky-400/50 dark:hover:text-sky-300 ${
        show ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <ArrowUp className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
      <span className="hidden sm:inline">Top</span>
    </button>
  );
}
