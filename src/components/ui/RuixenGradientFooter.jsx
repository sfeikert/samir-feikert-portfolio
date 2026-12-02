import { useEffect, useRef } from 'react';

// Pure-CSS monochrome glow, monotonically darker down to #0a0a0a at the floor (no SVG blur filters)
const MONOCHROME_GLOW_BG = [
  // Tight deep-black floor right at the very bottom edge
  'linear-gradient(to top, rgba(10, 10, 10, 0.7) 0%, rgba(10, 10, 10, 0.36) 9%, rgba(10, 10, 10, 0.1) 18%, rgba(10, 10, 10, 0) 28%)',
  'radial-gradient(62% 96% at 50% 100%, rgba(10, 10, 10, 0.38) 0%, rgba(26, 26, 26, 0.26) 32%, rgba(74, 74, 74, 0.12) 56%, rgba(155, 155, 155, 0.04) 78%, rgba(255, 255, 255, 0) 100%)',
  'radial-gradient(112% 72% at 50% 100%, rgba(10, 10, 10, 0.32) 0%, rgba(36, 36, 36, 0.18) 40%, rgba(118, 118, 118, 0.05) 72%, rgba(255, 255, 255, 0) 100%)',
  'linear-gradient(to top, rgba(10, 10, 10, 0.4) 0%, rgba(14, 14, 14, 0.3) 14%, rgba(44, 44, 44, 0.13) 38%, rgba(128, 128, 128, 0.03) 68%, rgba(255, 255, 255, 0) 100%)',
].join(', ');

// Subtle 180x180 monochrome film grain (overlay blend: invisible on white, only lives inside the dark glow)
const FILM_GRAIN_SVG = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
);
const FILM_GRAIN_URL = `url("data:image/svg+xml,${FILM_GRAIN_SVG}")`;

const GRAIN_MASK =
  'radial-gradient(110% 92% at 50% 100%, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 48%, rgba(0, 0, 0, 0) 90%)';

// Extra stretch when the user keeps pulling past the end of the page (wheel / touch / iOS rubber band)
const MAX_PULL = 0.45;

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function RuixenGradientFooter({
  id,
  children,
  gradientHeight = 'clamp(108px, 19vh, 180px)',
  minReveal = 0.02,
  grain = 0.34,
  // Share of the glow height reserved below the content; the rest softly overlaps the footer content
  reserve = 0.4,
  className,
  style,
}) {
  const bandRef = useRef(null);
  const glowRef = useRef(null);
  const grainRef = useRef(null);

  useEffect(() => {
    const band = bandRef.current;
    const glow = glowRef.current;
    if (!band || !glow) return;

    const grainEl = grainRef.current;
    const doc = band.ownerDocument;
    const win = doc.defaultView ?? window;
    const reduceMotion = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let base = minReveal;
    let pull = 0;
    let lastPullAt = 0;
    let prevFrame = 0;
    let raf = 0;
    let touchY = null;

    const remaining = () =>
      doc.documentElement.scrollHeight - win.innerHeight - win.scrollY;

    const measure = () => {
      const h = band.offsetHeight || 1;
      const left = remaining();
      base = minReveal + (1 - minReveal) * clamp01((h - left) / h);
      // iOS Safari rubber band reports scroll beyond the end -> stretch further
      if (left < 0 && !reduceMotion) {
        pull = Math.max(pull, Math.min(MAX_PULL, (-left / h) * 0.9));
        lastPullAt = performance.now();
      }
    };

    // Direct DOM writes on one GPU layer: no React re-renders, glow + grain never drift apart
    const paint = () => {
      glow.style.transform = `scaleY(${(base + pull).toFixed(4)})`;
      if (grainEl) {
        const reveal = clamp01((base - minReveal) / (1 - minReveal || 1));
        grainEl.style.opacity = (grain * reveal).toFixed(3);
      }
    };

    const frame = (now) => {
      raf = 0;
      const dt = prevFrame ? Math.min(3, (now - prevFrame) / 16.667) : 1;
      prevFrame = now;
      measure();
      if (pull > 0 && now - lastPullAt > 90) {
        pull *= Math.pow(0.84, dt);
        if (pull < 0.002) pull = 0;
      }
      paint();
      if (pull > 0) {
        raf = win.requestAnimationFrame(frame);
      } else {
        prevFrame = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = win.requestAnimationFrame(frame);
    };

    const addPull = (amount) => {
      if (reduceMotion) return;
      pull = Math.min(MAX_PULL, pull + amount);
      lastPullAt = performance.now();
      schedule();
    };

    const onWheel = (e) => {
      if (e.deltaY > 0 && remaining() <= 2) addPull(Math.min(e.deltaY, 120) * 0.0016);
    };
    const onTouchStart = (e) => {
      touchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e) => {
      const y = e.touches[0]?.clientY;
      if (touchY == null || y == null) return;
      const dy = touchY - y;
      touchY = y;
      if (dy > 0 && remaining() <= 2) addPull(dy * 0.004);
    };
    const onTouchEnd = () => {
      touchY = null;
    };

    measure();
    paint();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    ro?.observe(doc.body);
    win.addEventListener('scroll', schedule, { passive: true });
    win.addEventListener('resize', schedule, { passive: true });
    win.addEventListener('wheel', onWheel, { passive: true });
    win.addEventListener('touchstart', onTouchStart, { passive: true });
    win.addEventListener('touchmove', onTouchMove, { passive: true });
    win.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      if (raf) win.cancelAnimationFrame(raf);
      ro?.disconnect();
      win.removeEventListener('scroll', schedule);
      win.removeEventListener('resize', schedule);
      win.removeEventListener('wheel', onWheel);
      win.removeEventListener('touchstart', onTouchStart);
      win.removeEventListener('touchmove', onTouchMove);
      win.removeEventListener('touchend', onTouchEnd);
    };
  }, [minReveal, grain]);

  return (
    <footer
      id={id}
      className={className}
      style={{
        position: 'relative',
        paddingBottom: `calc(${gradientHeight} * ${reserve})`,
        ...style,
      }}
    >
      <div className="relative z-10">{children}</div>

      <div
        ref={bandRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: gradientHeight,
          // Above the footer content (z-10) so the glow softly washes over it; clicks pass through
          zIndex: 15,
          pointerEvents: 'none',
        }}
      >
        <div
          ref={glowRef}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: MONOCHROME_GLOW_BG,
            transformOrigin: 'bottom',
            transform: `scaleY(${minReveal})`,
            willChange: 'transform',
          }}
        />
        {grain > 0 && (
          <div
            ref={grainRef}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: FILM_GRAIN_URL,
              backgroundRepeat: 'repeat',
              backgroundSize: '180px 180px',
              mixBlendMode: 'overlay',
              opacity: 0,
              WebkitMaskImage: GRAIN_MASK,
              maskImage: GRAIN_MASK,
            }}
          />
        )}
      </div>
    </footer>
  );
}

export default RuixenGradientFooter;
