import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const EDITORIAL_VARIANTS = [
  'corner-top-right',
  'editorial-offset-left',
  'corner-bottom-right',
  'editorial-offset-right',
  'corner-top-left',
  'corner-bottom-left',
  'editorial-center',
];

const LAYOUT_STYLES = {
  'full-fit': {
    container: 'absolute inset-0 w-full h-full flex items-center justify-center p-0',
    media: 'block w-full h-full object-contain pointer-events-none',
    sizes: '100vw',
    isFullFit: true,
  },
  'editorial-center': {
    container:
      'absolute inset-0 w-full h-full flex items-center justify-center px-10 sm:px-14 lg:px-16 pt-14 sm:pt-10 pb-12 sm:pb-10',
    media:
      'block w-auto h-auto max-w-full sm:max-w-[78vw] max-h-[78vh] sm:max-h-[86vh] supports-[height:100svh]:max-h-[78svh] sm:supports-[height:100svh]:max-h-[86svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 78vw, 80vw',
    isFullFit: false,
  },
  'editorial-offset-left': {
    container:
      'absolute inset-0 w-full h-full flex items-center justify-start pl-10 sm:pl-[7vw] lg:pl-[10vw] pr-10 sm:pr-[16vw] pt-14 sm:pt-10 pb-12 sm:pb-10',
    media:
      'block w-auto h-auto max-w-full max-h-[74vh] sm:max-h-[82vh] supports-[height:100svh]:max-h-[74svh] sm:supports-[height:100svh]:max-h-[82svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 74vw, 84vw',
    isFullFit: false,
  },
  'editorial-offset-right': {
    container:
      'absolute inset-0 w-full h-full flex items-center justify-end pr-10 sm:pr-[7vw] lg:pr-[10vw] pl-10 sm:pl-[16vw] pt-14 sm:pt-10 pb-12 sm:pb-10',
    media:
      'block w-auto h-auto max-w-full max-h-[74vh] sm:max-h-[82vh] supports-[height:100svh]:max-h-[74svh] sm:supports-[height:100svh]:max-h-[82svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 74vw, 84vw',
    isFullFit: false,
  },
  'corner-top-right': {
    container:
      'absolute inset-0 w-full h-full flex items-start justify-end pt-[11vh] sm:pt-[8vh] supports-[height:100svh]:pt-[11svh] sm:supports-[height:100svh]:pt-[8svh] pr-10 sm:pr-[7vw] lg:pr-[9vw] pl-[16vw] sm:pl-[28vw] pb-[14vh] supports-[height:100svh]:pb-[14svh]',
    media:
      'block w-auto h-auto max-w-full max-h-[60vh] sm:max-h-[68vh] supports-[height:100svh]:max-h-[60svh] sm:supports-[height:100svh]:max-h-[68svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 62vw, 76vw',
    isFullFit: false,
  },
  'corner-bottom-right': {
    container:
      'absolute inset-0 w-full h-full flex items-end justify-end pb-[10vh] sm:pb-[7vh] supports-[height:100svh]:pb-[10svh] sm:supports-[height:100svh]:pb-[7svh] pr-10 sm:pr-[7vw] lg:pr-[9vw] pl-[16vw] sm:pl-[28vw] pt-[14vh] supports-[height:100svh]:pt-[14svh]',
    media:
      'block w-auto h-auto max-w-full max-h-[60vh] sm:max-h-[68vh] supports-[height:100svh]:max-h-[60svh] sm:supports-[height:100svh]:max-h-[68svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 62vw, 76vw',
    isFullFit: false,
  },
  'corner-top-left': {
    container:
      'absolute inset-0 w-full h-full flex items-start justify-start pt-[12vh] sm:pt-[9vh] supports-[height:100svh]:pt-[12svh] sm:supports-[height:100svh]:pt-[9svh] pl-10 sm:pl-[7vw] lg:pl-[9vw] pr-[16vw] sm:pr-[28vw] pb-[14vh] supports-[height:100svh]:pb-[14svh]',
    media:
      'block w-auto h-auto max-w-full max-h-[58vh] sm:max-h-[66vh] supports-[height:100svh]:max-h-[58svh] sm:supports-[height:100svh]:max-h-[66svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 62vw, 76vw',
    isFullFit: false,
  },
  'corner-bottom-left': {
    container:
      'absolute inset-0 w-full h-full flex items-end justify-start pb-[12vh] sm:pb-[10vh] supports-[height:100svh]:pb-[12svh] sm:supports-[height:100svh]:pb-[10svh] pl-10 sm:pl-[7vw] lg:pl-[9vw] pr-[16vw] sm:pr-[28vw] pt-[14vh] supports-[height:100svh]:pt-[14svh]',
    media:
      'block w-auto h-auto max-w-full max-h-[56vh] sm:max-h-[64vh] supports-[height:100svh]:max-h-[56svh] sm:supports-[height:100svh]:max-h-[64svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 62vw, 76vw',
    isFullFit: false,
  },
  'compact-fit': {
    container:
      'absolute inset-0 w-full h-full flex items-center justify-center px-10 sm:px-14 lg:px-16 pt-14 sm:pt-12 pb-12 sm:pb-12',
    media:
      'block w-auto h-auto max-w-full sm:max-w-[740px] lg:max-w-[780px] max-h-[62vh] sm:max-h-[66vh] supports-[height:100svh]:max-h-[62svh] sm:supports-[height:100svh]:max-h-[66svh] object-contain pointer-events-none',
    sizes: '(min-width: 1024px) 780px, 84vw',
    isFullFit: false,
  },
};

function hashSeed(text = '') {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getSlideLayouts(items, slugSeed) {
  const total = items.length;
  const layouts = [];
  let prevEditorial = null;
  let portraitEditorialStep = 0;

  for (let index = 0; index < total; index++) {
    const item = items[index] || {};
    const w = item.width || 1080;
    const h = item.height || 1350;

    // Compact low-res originals (e.g. 1080x864 Basketball Portraits) stay at natural crisp scale instead of stretching edge-to-edge
    if (item.type !== 'video' && w <= 1150 && h <= 1000) {
      layouts.push('compact-fit');
      continue;
    }

    const isLandscape = w > h;

    // Every other landscape photo/video and Slide 0 always use full available viewport size
    if (isLandscape || index === 0 || total <= 1) {
      layouts.push('full-fit');
      continue;
    }

    if (total === 2) {
      layouts.push('editorial-center');
      continue;
    }

    const beat = portraitEditorialStep % 5;
    portraitEditorialStep += 1;
    if (beat === 1 || beat === 3 || beat === 4) {
      layouts.push('full-fit');
      continue;
    }

    // First portrait editorial beat opens with a large centered uncropped frame
    if (prevEditorial === null) {
      prevEditorial = 'editorial-center';
      layouts.push('editorial-center');
      continue;
    }

    const editorialSlot = Math.floor(portraitEditorialStep / 5) * 2 + (beat === 2 ? 1 : 0);
    let variantIdx = (editorialSlot + slugSeed) % EDITORIAL_VARIANTS.length;
    if (EDITORIAL_VARIANTS[variantIdx] === prevEditorial) {
      variantIdx = (variantIdx + 1) % EDITORIAL_VARIANTS.length;
    }
    const chosen = EDITORIAL_VARIANTS[variantIdx];
    prevEditorial = chosen;
    layouts.push(chosen);
  }

  return layouts;
}

function isExhibitionReferrer(refUrl) {
  return (
    refUrl.pathname === '/exhibition' ||
    refUrl.pathname === '/exhibition/' ||
    (refUrl.pathname === '/' && refUrl.searchParams.get('overlay') === 'exhibition')
  );
}

function navigateBack(cameFromExhibition) {
  if (cameFromExhibition) {
    if (window.history.length > 1 && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin && isExhibitionReferrer(refUrl)) {
          window.history.back();
          return;
        }
      } catch {
        // Fall through to exhibition URL
      }
    }
    window.location.href = '/exhibition';
    return;
  }

  if (window.history.length > 1 && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (
        refUrl.origin === window.location.origin &&
        refUrl.pathname === '/' &&
        !refUrl.searchParams.get('overlay')
      ) {
        window.history.back();
        return;
      }
    } catch {
      // Fall through to root navigation
    }
  }
  window.location.href = '/';
}

function StageVideo({ media, isCurrent, isFullFit, mediaClass }) {
  const videoRef = useRef(null);
  const posterSrc = media.posterWebp || media.poster;
  const [isPlaying, setIsPlaying] = useState(!posterSrc);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;

    if (isCurrent) {
      vid.play().catch(() => {});
      if (!vid.paused && vid.readyState >= 2) {
        setIsPlaying(true);
      }
    } else {
      vid.pause();
    }
  }, [isCurrent]);

  const width = media.width || 1080;
  const height = media.height || 1350;

  if (isFullFit) {
    return (
      <div className="relative w-full h-full pointer-events-none">
        {posterSrc && (
          <img
            src={posterSrc}
            alt=""
            width={width}
            height={height}
            loading="eager"
            decoding="sync"
            draggable={false}
            className={mediaClass}
          />
        )}
        <video
          ref={videoRef}
          src={media.src}
          poster={posterSrc}
          width={width}
          height={height}
          muted
          loop
          autoPlay={isCurrent}
          playsInline
          preload={isCurrent ? 'auto' : 'metadata'}
          onPlaying={() => setIsPlaying(true)}
          className={`${posterSrc ? 'absolute inset-0 ' : ''}${mediaClass} transition-opacity duration-300 ${
            isPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <track kind="captions" src="/media/silent.vtt" srcLang="de" label="Ohne Ton" default />
        </video>
      </div>
    );
  }

  if (!posterSrc) {
    return (
      <video
        ref={videoRef}
        src={media.src}
        width={width}
        height={height}
        muted
        loop
        autoPlay={isCurrent}
        playsInline
        preload={isCurrent ? 'auto' : 'metadata'}
        onPlaying={() => setIsPlaying(true)}
        className={mediaClass}
      >
        <track kind="captions" src="/media/silent.vtt" srcLang="de" label="Ohne Ton" default />
      </video>
    );
  }

  return (
    <div className="relative inline-flex max-w-full max-h-full items-center justify-center pointer-events-none">
      <img
        src={posterSrc}
        alt=""
        width={width}
        height={height}
        loading="eager"
        decoding="sync"
        draggable={false}
        className={mediaClass}
      />
      <video
        ref={videoRef}
        src={media.src}
        poster={posterSrc}
        width={width}
        height={height}
        muted
        loop
        autoPlay={isCurrent}
        playsInline
        preload={isCurrent ? 'auto' : 'metadata'}
        onPlaying={() => setIsPlaying(true)}
        className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300 ${
          isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <track kind="captions" src="/media/silent.vtt" srcLang="de" label="Ohne Ton" default />
      </video>
    </div>
  );
}

export default function ProjectGalleryView({ project }) {
  const images = project?.images?.length
    ? project.images
    : [
        {
          src: project?.src || '/media/placeholder-black.svg',
          stageSrc: project?.stageSrc,
          stageSrcSet: project?.stageSrcSet,
          gridSrc: project?.gridSrc,
          poster: project?.poster,
          posterWebp: project?.posterWebp,
          type: project?.type || 'image',
          width: project?.width || 1080,
          height: project?.height || 1350,
          aspect: project?.aspect || 'auto',
          caption: '',
        },
      ];

  const total = images.length;
  const [slideState, setSlideState] = useState({
    current: 0,
    leaving: null,
    hasInteracted: false,
  });
  const currentIndex = slideState.current;
  const leavingIndex = slideState.leaving;
  const hasInteracted = slideState.hasInteracted;
  const [cameFromExhibition, setCameFromExhibition] = useState(false);
  const [hoverSide, setHoverSide] = useState(null);
  const stageRef = useRef(null);
  const leftArrowRef = useRef(null);
  const rightArrowRef = useRef(null);

  const slugSeed = useMemo(
    () => hashSeed(project?.slug || project?.label || ''),
    [project?.slug, project?.label]
  );

  const slideLayouts = useMemo(
    () => getSlideLayouts(images, slugSeed),
    [images, slugSeed]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'exhibition') {
      setCameFromExhibition(true);
    }
    const slideParam = params.get('slide');
    if (slideParam !== null) {
      const parsed = parseInt(slideParam, 10);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < total) {
        setSlideState({ current: parsed, leaving: null, hasInteracted: false });
      }
    }
  }, [total]);

  useEffect(() => {
    if (leavingIndex === null) return undefined;
    const timer = window.setTimeout(() => {
      setSlideState((prev) => (prev.leaving === null ? prev : { ...prev, leaving: null }));
    }, 380);
    return () => window.clearTimeout(timer);
  }, [currentIndex, leavingIndex]);

  const pointerRef = useRef({
    pointerId: null,
    pointerType: null,
    axis: null,
    maxAbsDx: 0,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    isDown: false,
  });

  const stepToIndex = useCallback(
    (computeNext) => {
      if (total <= 1) return;
      setSlideState((prev) => {
        const next = computeNext(prev.current);
        if (next === prev.current) return prev;
        return {
          current: next,
          leaving: prev.current,
          hasInteracted: true,
        };
      });
    },
    [total]
  );

  const goNext = useCallback(() => {
    stepToIndex((prev) => (prev + 1) % total);
  }, [stepToIndex, total]);

  const goPrev = useCallback(() => {
    stepToIndex((prev) => (prev - 1 + total) % total);
  }, [stepToIndex, total]);

  // Keyboard navigation (ArrowRight -> next, ArrowLeft -> prev, Escape -> return)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.defaultPrevented || document.body.style.overflow === 'hidden') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape') {
        navigateBack(cameFromExhibition);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, cameFromExhibition]);

  // Reset stage pointer state if a press started on <main> and finished outside it
  useEffect(() => {
    const clearStagePointer = () => {
      if (!pointerRef.current.isDown) return;
      pointerRef.current.isDown = false;
      pointerRef.current.axis = null;
    };

    window.addEventListener('pointerup', clearStagePointer);
    window.addEventListener('pointercancel', clearStagePointer);
    window.addEventListener('blur', clearStagePointer);
    return () => {
      window.removeEventListener('pointerup', clearStagePointer);
      window.removeEventListener('pointercancel', clearStagePointer);
      window.removeEventListener('blur', clearStagePointer);
    };
  }, []);

  // Preload & pre-decode adjacent stage WebP images for zero-flicker click-through
  useEffect(() => {
    if (total <= 1) return;
    const indicesToPreload = [
      (currentIndex + 1) % total,
      (currentIndex + 2) % total,
      (currentIndex - 1 + total) % total,
    ];

    indicesToPreload.forEach((idx) => {
      const item = images[idx];
      const targetSrc = item?.stageSrc || item?.src;
      if (item && item.type !== 'video' && targetSrc) {
        const layout = LAYOUT_STYLES[slideLayouts[idx]] || LAYOUT_STYLES['full-fit'];
        const preload = new Image();
        preload.decoding = 'sync';
        if (item.stageSrcSet) {
          preload.sizes = layout.sizes;
          preload.srcset = item.stageSrcSet;
        }
        preload.src = targetSrc;
        if (typeof preload.decode === 'function') {
          preload.decode().catch(() => {});
        }
      }
    });
  }, [currentIndex, images, total, slideLayouts]);

  const handleStagePointerDown = (e) => {
    if (e.pointerType !== 'mouse' && hoverSide !== null) {
      setHoverSide(null);
    }
    if (total <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerRef.current.isDown = true;
    pointerRef.current.pointerId = e.pointerId;
    pointerRef.current.pointerType = e.pointerType;
    pointerRef.current.axis = null;
    pointerRef.current.maxAbsDx = 0;
    pointerRef.current.startX = e.clientX;
    pointerRef.current.startY = e.clientY;
    pointerRef.current.lastX = e.clientX;
    pointerRef.current.lastY = e.clientY;
  };

  const handleStagePointerMove = (e) => {
    if (total > 1 && e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect();
      const nextSide = e.clientX - rect.left < rect.width * 0.5 ? 'left' : 'right';
      setHoverSide((prev) => (prev === nextSide ? prev : nextSide));
    }

    if (!pointerRef.current.isDown || pointerRef.current.pointerId !== e.pointerId) return;

    pointerRef.current.lastX = e.clientX;
    pointerRef.current.lastY = e.clientY;

    const dx = e.clientX - pointerRef.current.startX;
    const dy = e.clientY - pointerRef.current.startY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > pointerRef.current.maxAbsDx) {
      pointerRef.current.maxAbsDx = absDx;
    }

    if (pointerRef.current.pointerType === 'touch' && total > 1 && !pointerRef.current.axis) {
      if (absDx < 8 && absDy < 8) return;
      pointerRef.current.axis = absDx > absDy * 1.1 ? 'x' : 'y';
    }
  };

  const handleStagePointerCancel = () => {
    if (!pointerRef.current.isDown) return;
    const { startX, startY, lastX, lastY } = pointerRef.current;
    pointerRef.current.isDown = false;
    pointerRef.current.axis = null;

    const dx = lastX - startX;
    const dy = lastY - startY;

    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleStagePointerUp = (e) => {
    if (!pointerRef.current.isDown) return;
    const { axis, maxAbsDx, startX, startY, lastX, lastY } = pointerRef.current;
    pointerRef.current.isDown = false;
    pointerRef.current.axis = null;

    const endX = e.clientX ?? lastX;
    const endY = e.clientY ?? lastY;
    const dx = endX - startX;
    const dy = endY - startY;

    // Horizontal swipe on touch/trackpad
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
      return;
    }

    // Ignore dragged horizontal gesture or vertical scroll gesture
    if ((axis === 'x' && maxAbsDx > 12) || Math.abs(dy) > 14) return;

    // Exact 50% / 50% vertical center split across the entire stage
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = endX - rect.left;
    if (relX < rect.width * 0.5) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleStagePointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return;
    const nextTarget = e.relatedTarget;
    if (
      nextTarget instanceof Node &&
      (leftArrowRef.current?.contains(nextTarget) || rightArrowRef.current?.contains(nextTarget))
    ) {
      return;
    }
    setHoverSide(null);
  };

  const handleBackClick = (e) => {
    e.stopPropagation();
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      (e.button != null && e.button !== 0)
    ) {
      return;
    }
    if (window.history.length > 1 && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin) {
          const matchesTarget = cameFromExhibition
            ? isExhibitionReferrer(refUrl)
            : refUrl.pathname === '/' && !refUrl.searchParams.get('overlay');
          if (matchesTarget) {
            e.preventDefault();
            window.history.back();
          }
        }
      } catch {
        // Fall through to standard href navigation
      }
    }
  };

  const currentMedia = images[currentIndex] || images[0];

  return (
    <div className="relative h-[100vh] supports-[height:100svh]:h-[100svh] w-full overflow-hidden bg-white text-ink select-none">
      {/* Minimal Inverted Top-Left Back Link (Zero HeaderBar / Zero Pill Buttons) */}
      <a
        href={cameFromExhibition ? '/exhibition' : '/'}
        onClick={handleBackClick}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] sm:top-4 left-6 sm:left-8 lg:left-10 z-20 inline-flex items-center gap-1.5 min-h-[40px] py-1 font-sans font-normal text-[13px] sm:text-[14px] tracking-[0.12px] leading-none text-white mix-blend-difference hover:opacity-70 active:opacity-55 transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2"
      >
        <span aria-hidden="true">←</span>
        <span>{cameFromExhibition ? 'Exhibition' : 'Übersicht'}</span>
      </a>

      {/* Full-Viewport Single-Slide Editorial Stage (50% Left = Prev / 50% Right = Next) */}
      <main
        ref={stageRef}
        id="main-content"
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerCancel}
        onPointerLeave={handleStagePointerLeave}
        style={{
          touchAction: 'pan-y',
          cursor: 'default',
        }}
        className="sf-no-callout relative z-0 w-full h-full overflow-hidden bg-white cursor-default"
      >
        {images.map((media, idx) => {
          const isCurrent = idx === currentIndex;
          const isLeaving = idx === leavingIndex && !isCurrent;
          const isNeighbor =
            total > 1 &&
            (idx === (currentIndex + 1) % total ||
              idx === (currentIndex + 2) % total ||
              idx === (currentIndex - 1 + total) % total);

          if (!isCurrent && !isLeaving && !isNeighbor) return null;

          const layoutName = slideLayouts[idx] || 'full-fit';
          const layout = LAYOUT_STYLES[layoutName] || LAYOUT_STYLES['full-fit'];
          const w = media.width || 1080;
          const h = media.height || 1350;
          const stageImgSrc = media.stageSrc || media.src;
          const stageImgSizes = media.stageSrcSet ? layout.sizes : undefined;
          const slideAlt = isCurrent ? `${project?.label || 'Projekt'} — ${idx + 1}` : '';

          let stateClass = 'z-0 opacity-0 pointer-events-none';
          if (isCurrent) {
            stateClass = hasInteracted
              ? 'z-20 opacity-100 sf-slide-fade-in'
              : 'z-20 opacity-100';
          } else if (isLeaving) {
            stateClass = 'z-10 opacity-100 pointer-events-none';
          }

          return (
            <div
              key={`${media.src}-${idx}`}
              aria-hidden={!isCurrent}
              className={`${layout.container} bg-white ${stateClass}`}
            >
              {media.type === 'video' ? (
                <StageVideo
                  media={media}
                  isCurrent={isCurrent}
                  isFullFit={layout.isFullFit}
                  mediaClass={layout.media}
                />
              ) : (
                <img
                  src={stageImgSrc}
                  srcSet={media.stageSrcSet}
                  sizes={stageImgSizes}
                  alt={slideAlt}
                  width={w}
                  height={h}
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                  className={layout.media}
                />
              )}
            </div>
          );
        })}
      </main>

      {/* Small, Not-Too-Thin, Inverted Edge Arrows (Far Left & Far Right, Vertically Centered) */}
      {total > 1 && (
        <>
          <button
            ref={leftArrowRef}
            type="button"
            onClick={goPrev}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setHoverSide('left');
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              const nextTarget = e.relatedTarget;
              if (nextTarget instanceof Node && stageRef.current?.contains(nextTarget)) return;
              setHoverSide(null);
            }}
            aria-label="Vorheriges Bild"
            className={`absolute left-1.5 sm:left-3 lg:left-4 top-1/2 -translate-y-1/2 z-20 p-2 text-white mix-blend-difference cursor-default transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2 ${
              hoverSide === 'left' ? 'opacity-100' : 'opacity-65'
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 fill-none stroke-current transition-transform duration-200 ${
                hoverSide === 'left' ? '-translate-x-0.5' : 'translate-x-0'
              }`}
              strokeWidth="2.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M10.25 3L5.25 8L10.25 13" />
            </svg>
          </button>

          <button
            ref={rightArrowRef}
            type="button"
            onClick={goNext}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setHoverSide('right');
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              const nextTarget = e.relatedTarget;
              if (nextTarget instanceof Node && stageRef.current?.contains(nextTarget)) return;
              setHoverSide(null);
            }}
            aria-label="Nächstes Bild"
            className={`absolute right-1.5 sm:right-3 lg:right-4 top-1/2 -translate-y-1/2 z-20 p-2 text-white mix-blend-difference cursor-default transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2 ${
              hoverSide === 'right' ? 'opacity-100' : 'opacity-65'
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 fill-none stroke-current transition-transform duration-200 ${
                hoverSide === 'right' ? 'translate-x-0.5' : 'translate-x-0'
              }`}
              strokeWidth="2.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M5.75 3L10.75 8L5.75 13" />
            </svg>
          </button>
        </>
      )}

      {/* Bottom-Left Project Title & Optional Photo Caption Only (Zero Slide Counter) */}
      <div className="pointer-events-none absolute bottom-[max(1.125rem,env(safe-area-inset-bottom))] sm:bottom-6 left-6 sm:left-8 lg:left-10 z-20 max-w-[78vw] sm:max-w-[54vw] text-white mix-blend-difference">
        <h1 className="font-sans font-normal text-[13px] sm:text-[14px] tracking-[0.12px] leading-snug truncate">
          {project?.label}
          {currentMedia?.caption ? (
            <span className="opacity-75"> — {currentMedia.caption}</span>
          ) : null}
        </h1>
      </div>
    </div>
  );
}
