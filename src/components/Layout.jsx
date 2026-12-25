import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ isDark, onToggleTheme }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Soft ambient background wash */}
      <div aria-hidden="true" className="ambient-backdrop pointer-events-none fixed inset-0 z-0" />

      <Navbar isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className="relative z-10 flex-1">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
}
