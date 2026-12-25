import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Projects from './pages/Projects.jsx';
import Reviews from './pages/Reviews.jsx';
import Challenges from './pages/Challenges.jsx';
import Contact from './pages/Contact.jsx';
import { useTheme } from './hooks/useTheme.js';

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Routes>
      <Route element={<Layout isDark={isDark} onToggleTheme={toggleTheme} />}>
        <Route path="/" element={<Home isDark={isDark} />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
