import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Interactive button/link with:
 * - Subtle magnetic hover on desktop (fine pointer)
 * - Soft expanding ripple + press scale on mouse click & touch tap
 * - Pure CSS transform/opacity, respects prefers-reduced-motion
 */
export default function InteractiveButton({
  to,
  href,
  onClick,
  variant = 'primary',
  className = '',
  children,
  ...rest
}) {
  const elRef = useRef(null);
  const timersRef = useRef([]);
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse' || isReducedMotion()) return;
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const tx = Math.max(-5, Math.min(5, dx * 4.5));
    const ty = Math.max(-4, Math.min(4, dy * 3.5));
    el.style.setProperty('--mag-x', `${tx.toFixed(1)}px`);
    el.style.setProperty('--mag-y', `${ty.toFixed(1)}px`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = elRef.current;
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  }, []);

  const spawnRipple = useCallback((e) => {
    if (isReducedMotion()) return;
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = `${Date.now()}-${Math.random()}`;
    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    const timer = setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
    timersRef.current.push(timer);
  }, []);

  const variantClass =
    variant === 'primary'
      ? 'btn-primary-soft ripple-light'
      : 'btn-secondary-soft ripple-indigo';

  const sharedClasses = `magnetic-btn relative inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3 text-[15px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF7] dark:focus-visible:ring-offset-[#0B1120] ${variantClass} ${className}`;

  const content = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="btn-ripple pointer-events-none absolute rounded-full"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            width: `${r.size}px`,
            height: `${r.size}px`,
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  const sharedProps = {
    ref: elRef,
    className: sharedClasses,
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
    onPointerDown: spawnRipple,
    onClick,
    ...rest,
  };

  if (to) {
    return (
      <Link to={to} {...sharedProps}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} {...sharedProps}>
        {content}
      </a>
    );
  }

  return (
    <button type={rest.type || 'button'} {...sharedProps}>
      {content}
    </button>
  );
}
