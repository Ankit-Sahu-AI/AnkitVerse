import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/profile.js';
import BrandMark from './BrandMark.jsx';

export default function Navbar({ isDark, onToggleTheme, onOpenPalette }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pillStyle, setPillStyle] = useState({ x: 0, width: 0, visible: false });
  const navRef = useRef(null);
  const linkRefs = useRef({});
  const menuBtnRef = useRef(null);
  const location = useLocation();
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || '');
  const shortcutLabel = isMac ? '⌘K' : 'Ctrl K';

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updateActivePill = useCallback(() => {
    const navEl = navRef.current;
    const activeEl = linkRefs.current[location.pathname];
    if (!navEl || !activeEl) {
      setPillStyle((prev) => ({ ...prev, visible: false }));
      return;
    }
    setPillStyle({
      x: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  }, [location.pathname]);

  useLayoutEffect(() => {
    updateActivePill();
  }, [updateActivePill]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    const ro = new ResizeObserver(updateActivePill);
    ro.observe(navEl);
    window.addEventListener('resize', updateActivePill, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateActivePill);
    };
  }, [updateActivePill]);

  return (
    <header
      className={`nav-frosted sticky top-0 z-50 w-full transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_8px_28px_-14px_rgba(15,23,42,0.18)] dark:shadow-[0_10px_28px_-18px_rgba(0,0,0,0.65)]' : ''
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand inside frosted pill so text never loses contrast over dark terminal or scrolled cards */}
        <Link
          to="/"
          className="tap-press group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-slate-900/8 bg-white/88 pl-1.5 pr-3.5 shadow-xs backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-700/70 dark:bg-slate-900/82"
        >
          <BrandMark
            size="md"
            alt="AnkitVerse logo"
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span
            style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}
            className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-100"
          >
            Ankit<span className="brand-gradient-text">Verse</span>
          </span>
        </Link>

        {/* Desktop navigation with smooth sliding active pill */}
        <nav
          ref={navRef}
          aria-label="Main navigation"
          className="relative hidden items-center gap-1 rounded-full border border-slate-900/8 bg-white/84 p-1 backdrop-blur-md md:flex dark:border-slate-700/60 dark:bg-slate-900/78"
        >
          <span
            aria-hidden="true"
            className="nav-active-pill pointer-events-none absolute bottom-1 top-1 left-0 rounded-full bg-indigo-50 ring-1 ring-indigo-500/18 dark:bg-indigo-500/22 dark:ring-sky-400/25"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translate3d(${pillStyle.x}px, 0, 0)`,
              opacity: pillStyle.visible ? 1 : 0,
            }}
          />
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              ref={(el) => {
                if (el) linkRefs.current[item.to] = el;
              }}
              className={({ isActive }) =>
                `tap-press relative z-10 inline-flex min-h-[40px] items-center rounded-full px-4 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                  isActive
                    ? 'text-[#3730A3] dark:text-sky-200'
                    : 'text-slate-700 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions — Command Palette trigger, theme toggle, mobile menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title={`Quick jump (${shortcutLabel})`}
            className="tap-press inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white/90 px-0 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] sm:w-auto sm:px-3.5 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            <Search className="h-[17px] w-[17px]" />
            <kbd className="hidden shrink-0 whitespace-nowrap rounded-md border border-slate-900/10 bg-slate-100/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 lg:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {shortcutLabel}
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="tap-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-sky-300"
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="tap-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/90 text-[#0F172A] hover:border-indigo-300 hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] md:hidden dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer — generous 48px rows */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="animate-fade-up border-t border-slate-900/8 bg-[#FAFAF7]/98 px-4 py-4 backdrop-blur-xl md:hidden dark:border-slate-800 dark:bg-slate-950/98"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `tap-press flex min-h-[48px] items-center rounded-[14px] px-4 text-[15px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] ${
                    isActive
                      ? 'bg-indigo-50 text-[#3730A3] ring-1 ring-indigo-500/15 dark:bg-indigo-500/20 dark:text-sky-200'
                      : 'text-[#0F172A] hover:bg-slate-200/50 dark:text-slate-200 dark:hover:bg-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
