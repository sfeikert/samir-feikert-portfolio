import { useEffect, useState } from 'react';

export default function DiaText({
  words = [],
  duration = 2400,
  suffix = '',
  className = '',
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
      }, 420);
    }, duration);

    return () => {
      window.clearInterval(interval);
      if (clearPrevTimer) window.clearTimeout(clearPrevTimer);
    };
  }, [words, duration]);

  if (!Array.isArray(words) || words.length === 0) return null;

  const activeWord = `${words[state.index]}${suffix}`;
  const prevWord = state.prevIndex !== null ? `${words[state.prevIndex]}${suffix}` : null;

  return (
    <span className={`sf-dia-wrap ${className}`} aria-label={words.join(', ')}>
      <span className="sf-dia-slot invisible" aria-hidden="true">
        {activeWord}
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
        <span className={state.step > 0 ? 'sf-dia-shimmer' : undefined}>
          {activeWord}
        </span>
      </span>
    </span>
  );
}
