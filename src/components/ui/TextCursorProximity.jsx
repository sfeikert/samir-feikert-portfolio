import { useEffect, useMemo, useRef } from 'react';

const DEFAULT_STYLES = {
  scale: { from: 1, to: 1.4 },
};

function computeFalloff(distance, radius, falloff) {
  if (distance >= radius || radius <= 0) return 0;
  const t = Math.max(0, Math.min(1, 1 - distance / radius));
  if (falloff === 'linear') return t;
  if (falloff === 'exponential') return t * t;
  // Smooth C1 bell curve (exact 0 at boundary, peak 1 under cursor)
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

function lerp(from, to, factor) {
  return from + (to - from) * factor;
}

export function TextCursorProximity({
  children,
  containerRef,
  radius = 62,
  falloff = 'gaussian',
  spread = 0,
  styles = DEFAULT_STYLES,
  as = 'span',
  className = '',
}) {
  const text = typeof children === 'string' ? children : '';
  const fallbackRef = useRef(null);
  const letterElsRef = useRef([]);

  const configRef = useRef({ radius, falloff, spread, styles });
  configRef.current = { radius, falloff, spread, styles: styles || DEFAULT_STYLES };

  const { tokens, letterCount } = useMemo(() => {
    if (!text) return { tokens: [], letterCount: 0 };
    const rawTokens = text.split(/(\s+)/).filter(Boolean);
    let cursor = 0;
    const mapped = rawTokens.map((token) => {
      if (/^\s+$/.test(token)) {
        return { isSpace: true, value: ' ' };
      }
      const chars = Array.from(token).map((char) => ({
        char,
        index: cursor++,
      }));
      return { isSpace: false, chars };
    });
    return { tokens: mapped, letterCount: cursor };
  }, [text]);

  useEffect(() => {
    letterElsRef.current.length = letterCount;
  }, [letterCount]);

  useEffect(() => {
    if (letterCount === 0 || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReducedMotion || !supportsHover) return;

    const container = containerRef?.current || fallbackRef.current;
    if (!container) return;

    const relX = new Float32Array(letterCount);
    const relY = new Float32Array(letterCount);
    const current = new Float32Array(letterCount);
    const currentX = new Float32Array(letterCount);
    const appliedX = new Float32Array(letterCount);
    const appliedY = new Float32Array(letterCount);
    let measured = false;
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let rafId = 0;
    let lastTime = 0;

    const getContainerScale = (cRect) => {
      const ow = container.offsetWidth;
      const oh = container.offsetHeight;
      return {
        sx: ow > 0 && cRect.width > 0 ? cRect.width / ow : 1,
        sy: oh > 0 && cRect.height > 0 ? cRect.height / oh : 1,
      };
    };

    const measureLetters = () => {
      const cRect = container.getBoundingClientRect();
      if (!cRect.width && !cRect.height) return;
      const { sx, sy } = getContainerScale(cRect);
      const els = letterElsRef.current;
      for (let i = 0; i < letterCount; i++) {
        const el = els[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        relX[i] = (r.left - cRect.left + r.width * 0.5) / sx - appliedX[i];
        relY[i] = (r.top - cRect.top + r.height * 0.5) / sy - appliedY[i];
      }
      measured = true;
    };

    const resetStyles = () => {
      const els = letterElsRef.current;
      for (let i = 0; i < letterCount; i++) {
        current[i] = 0;
        currentX[i] = 0;
        appliedX[i] = 0;
        appliedY[i] = 0;
        const el = els[i];
        if (el) {
          el.style.transform = '';
          el.style.opacity = '';
          el.style.zIndex = '';
        }
      }
    };

    const tick = (now) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000)) : 0.016;
      lastTime = now;

      const { radius: r, falloff: fMode, spread: sp, styles: st } = configRef.current;
      const blend = 1 - Math.exp(-dt * 16);
      const els = letterElsRef.current;
      const hasScale = Boolean(st?.scale);
      const hasY = Boolean(st?.y);
      const hasOpacity = Boolean(st?.opacity);

      let anyMoving = false;

      for (let i = 0; i < letterCount; i++) {
        let target = 0;
        let targetX = 0;
        if (pointerActive && measured) {
          const dx = relX[i] - pointerX;
          const dy = relY[i] - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist < r) {
            target = computeFalloff(dist, r, fMode);
            if (sp > 0) {
              targetX = dx * sp * target;
            }
          }
        }

        const prev = current[i];
        let next = prev + (target - prev) * blend;
        if (Math.abs(target - next) < 0.001) {
          next = target;
        }
        current[i] = next;

        const prevX = currentX[i];
        let nextX = prevX + (targetX - prevX) * blend;
        if (Math.abs(targetX - nextX) < 0.01) {
          nextX = targetX;
        }
        currentX[i] = nextX;

        if (Math.abs(next - target) > 0.001 || Math.abs(nextX - targetX) > 0.01) {
          anyMoving = true;
        }

        const el = els[i];
        if (!el) continue;

        if (next === 0 && target === 0 && nextX === 0 && targetX === 0) {
          if (prev > 0 || prevX !== 0) {
            el.style.transform = '';
            el.style.opacity = '';
            el.style.zIndex = '';
            appliedX[i] = 0;
            appliedY[i] = 0;
          }
          continue;
        }

        if (
          Math.abs(next - prev) > 0.0004 ||
          Math.abs(nextX - prevX) > 0.01 ||
          (prev === 0 && next > 0)
        ) {
          const scaleVal = hasScale ? lerp(st.scale.from, st.scale.to, next) : 1;
          const yVal = hasY ? lerp(st.y.from, st.y.to, next) : 0;
          appliedX[i] = nextX;
          appliedY[i] = yVal;
          el.style.transform = `translate3d(${nextX.toFixed(2)}px, ${yVal.toFixed(2)}px, 0) scale(${scaleVal.toFixed(3)})`;
          if (hasOpacity) {
            el.style.opacity = lerp(st.opacity.from, st.opacity.to, next).toFixed(3);
          }
          el.style.zIndex = next > 0.18 ? '2' : '';
        }
      }

      if (anyMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const updatePointerCoords = (clientX, clientY) => {
      if (!measured) {
        measureLetters();
      }
      const cRect = container.getBoundingClientRect();
      const { sx, sy } = getContainerScale(cRect);
      pointerX = (clientX - cRect.left) / sx;
      pointerY = (clientY - cRect.top) / sy;
    };

    const updatePointer = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      updatePointerCoords(e.clientX, e.clientY);
      pointerActive = true;
      ensureLoop();
    };

    const onPointerEnter = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      measureLetters();
      updatePointer(e);
    };

    const onPointerLeave = () => {
      pointerActive = false;
      ensureLoop();
    };

    const onScroll = () => {
      if (!pointerActive) return;
      const cRect = container.getBoundingClientRect();
      const pad = 8;
      if (
        lastClientX < cRect.left - pad ||
        lastClientX > cRect.right + pad ||
        lastClientY < cRect.top - pad ||
        lastClientY > cRect.bottom + pad
      ) {
        pointerActive = false;
      } else {
        updatePointerCoords(lastClientX, lastClientY);
      }
      ensureLoop();
    };

    const invalidateMeasure = () => {
      measured = false;
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidateMeasure) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    }

    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointermove', updatePointer);
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', invalidateMeasure, { passive: true });
    window.addEventListener('blur', onPointerLeave);

    if (document.fonts?.ready) {
      document.fonts.ready.then(invalidateMeasure).catch(() => {});
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointermove', updatePointer);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', invalidateMeasure);
      window.removeEventListener('blur', onPointerLeave);
      resetStyles();
    };
  }, [containerRef, text, letterCount]);

  if (!text) return null;

  const Wrapper = as;

  return (
    <Wrapper ref={fallbackRef} className={className}>
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, tokenIdx) =>
          token.isSpace ? (
            ' '
          ) : (
            <span key={tokenIdx} className="inline-block whitespace-nowrap">
              {token.chars.map(({ char, index }) => (
                <span
                  key={index}
                  ref={(el) => {
                    letterElsRef.current[index] = el;
                  }}
                  className="relative inline-block origin-center"
                >
                  {char}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </Wrapper>
  );
}

export default TextCursorProximity;
