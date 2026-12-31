import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import { useTheme } from './hooks/useTheme.js';

const About = lazy(() => import('./pages/About.jsx'));
const Projects = lazy(() => import('./pages/Projects.jsx'));
const Reviews = lazy(() => import('./pages/Reviews.jsx'));
const Challenges = lazy(() => import('./pages/Challenges.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));

function RouteLoader() {
  return (
    <div
      className="mx-auto min-h-[calc(100dvh-4.25rem)] max-w-6xl px-5 py-16 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="glass-card h-10 w-48 animate-pulse" />
      <div className="glass-card mt-5 h-32 w-full animate-pulse" />
    </div>
  );
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<Layout isDark={isDark} onToggleTheme={toggleTheme} />}>
          <Route path="/" element={<Home isDark={isDark} />} />
          <Route
            path="/about"
            element={
              <Suspense fallback={<RouteLoader />}>
                <About />
              </Suspense>
            }
          />
          <Route
            path="/projects"
            element={
              <Suspense fallback={<RouteLoader />}>
                <Projects />
              </Suspense>
            }
          />
          <Route
            path="/reviews"
            element={
              <Suspense fallback={<RouteLoader />}>
                <Reviews />
              </Suspense>
            }
          />
          <Route
            path="/challenges"
            element={
              <Suspense fallback={<RouteLoader />}>
                <Challenges />
              </Suspense>
            }
          />
          <Route
            path="/contact"
            element={
              <Suspense fallback={<RouteLoader />}>
                <Contact />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
