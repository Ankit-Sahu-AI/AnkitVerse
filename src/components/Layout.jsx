import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ScrollProgress from './ScrollProgress.jsx';
import BackToTop from './BackToTop.jsx';
import CommandPalette from './CommandPalette.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function Layout({ isDark, onToggleTheme }) {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

  usePageMeta(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0b1120' : '#fafaf7');
    }
  }, [isDark]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[#4F46E5] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--indigo)] focus:ring-offset-2"
      >
        Skip to main content
      </a>

      <ScrollProgress />

      {/* Soft ambient background wash */}
      <div aria-hidden="true" className="ambient-backdrop pointer-events-none fixed inset-0 z-0" />

      <Navbar
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 focus:outline-none">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      <Footer />
      <BackToTop />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
    </div>
  );
}
