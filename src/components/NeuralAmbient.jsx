import { useEffect, useRef } from 'react';

/**
 * Calm, pointer-reactive neural constellation canvas for the hero backdrop.
 * - Ultra-lightweight 2D canvas (zero WebGL overhead)
 * - Soft indigo/sky nodes form whisper-thin synaptic lines toward the cursor/touch
 * - Pauses automatically when scrolled offscreen or tab is hidden
 * - Respects prefers-reduced-motion (renders a single still frame)
 */
export default function NeuralAmbient({ isDark = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mq?.matches);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let inView = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const NODE_COUNT = window.innerWidth < 640 ? 18 : 28;
    const LINK_DIST = 115;
    const POINTER_DIST = 155;

    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: (((i % 5) - 2) * 0.00018) || 0.00012,
      vy: ((((i * 3) % 5) - 2) * 0.00016) || -0.00011,
      r: 1.4 + (i % 3) * 0.65,
      sky: i % 3 === 0,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const lineBase = isDark ? '129, 140, 248' : '79, 70, 229';
      const skyBase = isDark ? '56, 189, 248' : '2, 132, 199';

      // Move nodes smoothly
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
          if (n.y < 0.04 || n.y > 0.96) n.vy *= -1;
        }
      }

      // Draw soft synaptic connections
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        const ax = nodes[i].x * width;
        const ay = nodes[i].y * height;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const bx = nodes[j].x * width;
          const by = nodes[j].y * height;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * (isDark ? 0.16 : 0.11);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        // Pointer synaptic pull
        if (pointer.active) {
          const pd = Math.hypot(ax - pointer.x, ay - pointer.y);
          if (pd < POINTER_DIST) {
            const alpha = (1 - pd / POINTER_DIST) * (isDark ? 0.42 : 0.28);
            ctx.strokeStyle = `rgba(${skyBase}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const x = n.x * width;
        const y = n.y * height;
        const near = pointer.active && Math.hypot(x - pointer.x, y - pointer.y) < POINTER_DIST;
        const color = n.sky ? skyBase : lineBase;
        const alpha = near ? (isDark ? 0.78 : 0.65) : isDark ? 0.34 : 0.24;
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, near ? n.r + 0.9 : n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (reducedMotion || document.hidden || !inView) {
        rafId = null;
        return;
      }
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    const startIfReady = () => {
      if (!reducedMotion && !document.hidden && inView && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      if (!inView) return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startIfReady();
      }
    };

    const onReducedChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
        drawFrame();
      } else {
        startIfReady();
      }
    };

    resize();
    drawFrame();
    startIfReady();

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawFrame();
    });
    ro.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (!inView && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              } else {
                startIfReady();
              }
            },
            { threshold: 0.02 }
          )
        : null;
    io?.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    mq?.addEventListener?.('change', onReducedChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      mq?.removeEventListener?.('change', onReducedChange);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[580px] w-full opacity-90"
    />
  );
}
