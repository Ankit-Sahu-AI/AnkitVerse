import { useCallback, useEffect, useRef } from 'react';

const MAX_TILT_DEG = 5.5;
const HOVER_SCALE = 1.03;

/**
 * Interactive card with gentle 3D tilt, scale 1.03, soft indigo glow, and
 * a crisp specular top-edge sheen following either mouse pointer or touch finger.
 * - Uses transform + opacity + CSS vars only (zero layout thrash)
 * - Leaves vertical scrolling completely smooth (touch-action: pan-y)
 * - Respects prefers-reduced-motion
 */
export default function TiltCard({
  as: Component = 'article',
  className = '',
  contentClassName = '',
  style,
  children,
  ...rest
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applyTilt = useCallback((clientX, clientY, scale = HOVER_SCALE) => {
    const el = cardRef.current;
    if (!el || reducedMotionRef.current) return;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      const px = (x / rect.width) * 100;
      const py = (y / rect.height) * 100;
      const rx = -((y / rect.height - 0.5) * 2) * MAX_TILT_DEG;
      const ry = (x / rect.width - 0.5) * 2 * MAX_TILT_DEG;

      el.style.setProperty('--mx', `${px.toFixed(1)}%`);
      el.style.setProperty('--my', `${py.toFixed(1)}%`);
      el.style.setProperty('--glow-opacity', '1');
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;
    });
  }, []);

  const resetTilt = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--glow-opacity', '0');
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  }, []);

  const handlePointerMove = (e) => {
    // Allow smooth scrolling on touch unless actively pressing the card
    if (e.pointerType === 'touch' && e.buttons === 0) return;
    applyTilt(e.clientX, e.clientY, HOVER_SCALE);
  };

  const handlePointerDown = (e) => {
    applyTilt(e.clientX, e.clientY, HOVER_SCALE);
  };

  return (
    <Component
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={resetTilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      style={{
        '--mx': '50%',
        '--my': '50%',
        '--glow-opacity': '0',
        ...style,
      }}
      className={`glass-card tilt-card relative overflow-hidden ${className}`}
      {...rest}
    >
      {/* Crisp specular top-edge sheen on hover */}
      <span
        aria-hidden="true"
        className="tilt-card-sheen pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
      />
      {/* Soft indigo pointer-following glow (no neon, opacity-only transition) */}
      <span aria-hidden="true" className="tilt-card-glow pointer-events-none absolute inset-0" />
      <div className={`relative z-10 h-full ${contentClassName}`}>{children}</div>
    </Component>
  );
}
