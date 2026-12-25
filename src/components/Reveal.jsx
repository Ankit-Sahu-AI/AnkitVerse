import { useReveal } from '../hooks/useReveal.js';

/**
 * Scroll-triggered fade-up wrapper using transform + opacity only.
 */
export default function Reveal({ delay = 0, className = '', children }) {
  const { ref, isVisible } = useReveal();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-on-scroll ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
