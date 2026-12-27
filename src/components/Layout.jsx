import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ScrollProgress from './ScrollProgress.jsx';
import BackToTop from './BackToTop.jsx';
import CommandPalette from './CommandPalette.jsx';

export default function Layout({ isDark, onToggleTheme }) {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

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
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <ScrollProgress />

      {/* Soft ambient background wash */}
      <div aria-hidden="true" className="ambient-backdrop pointer-events-none fixed inset-0 z-0" />

      <Navbar
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main className="relative z-10 flex-1">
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
