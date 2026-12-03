import { useEffect, useRef, useState } from 'react';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';

export default function FloatingInquiryButton({ targetRef = null, scrollThreshold = 240 }) {
  const [visible, setVisible] = useState(false);
  const floatingControlsRef = useRef(null);

  useEffect(() => {
    if (visible) return;
    const activeEl = document.activeElement;
    if (activeEl && floatingControlsRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
  }, [visible]);

  useEffect(() => {
    const handleScroll = () => {
      if (targetRef?.current) {
        setVisible(targetRef.current.getBoundingClientRect().bottom <= 0);
      } else {
        setVisible(window.scrollY >= scrollThreshold);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [targetRef, scrollThreshold]);

  return (
    <div
      ref={floatingControlsRef}
      aria-hidden={!visible || undefined}
      className={`fixed top-[max(0.875rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] sm:top-5 sm:right-5 lg:right-6 z-30 flex items-center gap-2 sm:gap-2.5 transition-opacity duration-300 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <LiquidGlassButton
        size="nav"
        href="/about#anfrage"
        tabIndex={visible ? undefined : -1}
      >
        <span>Anfrage</span>
        <span aria-hidden="true" className="sf-cta-arrow-sm text-[12px]">
          →
        </span>
      </LiquidGlassButton>
    </div>
  );
}
