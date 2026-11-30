import { useEffect, useState } from 'react';
import TextCursorProximity from './ui/TextCursorProximity.jsx';

export default function DiaText({
  words = [],
  duration = 3200,
  suffix = '',
  className = '',
  proximityContainerRef = null,
  proximityProps = null,
}) {
  const [state, setState] = useState({ step: 0, index: 0, prevIndex: null });

  useEffect(() => {
    if (!Array.isArray(words) || words.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let clearPrevTimer = null;
    const interval = window.setInterval(() => {
      setState((prev) => ({
        step: prev.step + 1,
        index: (prev.index + 1) % words.length,
        prevIndex: prev.index,
      }));
      if (clearPrevTimer) window.clearTimeout(clearPrevTimer);
      clearPrevTimer = window.setTimeout(() => {
        setState((curr) => (curr.prevIndex === null ? curr : { ...curr, prevIndex: null }));
      }, 620);
    }, duration);

    return () => {
      window.clearInterval(interval);
      if (clearPrevTimer) window.clearTimeout(clearPrevTimer);
    };
  }, [words, duration]);

  if (!Array.isArray(words) || words.length === 0) return null;

  const activeWord = `${words[state.index]}${suffix}`;
  const prevWord = state.prevIndex !== null ? `${words[state.prevIndex]}${suffix}` : null;
  const isTransitioning = prevWord !== null;
  const longestWord = words.reduce(
    (longest, word) => (word.length > longest.length ? word : longest),
    words[0]
  );

  return (
    <span
      className={`sf-dia-wrap ${isTransitioning ? 'sf-dia-clip' : ''} ${className}`.trim()}
      aria-label={words.join(', ')}
    >
      <span className="sf-dia-slot invisible" aria-hidden="true">
        {longestWord}{suffix}
      </span>

      {prevWord !== null && (
        <span
          key={`out-${state.step}`}
          aria-hidden="true"
          className="sf-dia-slot sf-dia-out"
        >
          {prevWord}
        </span>
      )}

      <span
        key={`in-${state.step}`}
        className={`sf-dia-slot ${state.step > 0 ? 'sf-dia-in' : ''}`}
      >
        {proximityContainerRef ? (
          <span className={state.step > 0 ? 'sf-dia-tint' : undefined}>
            <TextCursorProximity
              containerRef={proximityContainerRef}
              {...proximityProps}
            >
              {activeWord}
            </TextCursorProximity>
          </span>
        ) : (
          <span className={state.step > 0 ? 'sf-dia-shimmer' : undefined}>
            {activeWord}
          </span>
        )}
      </span>
    </span>
  );
}
