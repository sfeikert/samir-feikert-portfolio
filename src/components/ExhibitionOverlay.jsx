import { useEffect, useRef, useState } from 'react';
import { exhibitionItems as defaultExhibitionItems } from '../data/projects.js';

function ExhibitionVideo({ item, isEager }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const posterSrc = item.posterWebp || item.poster;

  return (
    <div
      style={
        item.width && item.height
          ? { aspectRatio: `${item.width} / ${item.height}` }
          : undefined
      }
      className="relative w-full overflow-hidden"
    >
      {posterSrc && (
        <img
          src={posterSrc}
          alt=""
          width={item.width}
          height={item.height}
          loading={isEager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="block w-full h-auto object-cover pointer-events-none"
        />
      )}
      <video
        src={item.src}
        poster={posterSrc}
        width={item.width}
        height={item.height}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const vid = e.currentTarget;
          vid.muted = true;
          vid.defaultMuted = true;
          if (vid.getClientRects().length > 0) {
            vid.play().catch(() => {});
          }
        }}
        onPlaying={() => setIsPlaying(true)}
        className={`block w-full pointer-events-none transition-opacity duration-300 ${
          posterSrc
            ? `h-full object-cover absolute inset-0 ${isPlaying ? 'opacity-100' : 'opacity-0'}`
            : 'h-auto object-cover opacity-100'
        }`}
      >
        <track kind="captions" src="/media/silent.vtt" srcLang="de" label="Ohne Ton" default />
      </video>
    </div>
  );
}

function renderMedia(item, isEager) {
  if (item.type === 'video') {
    return <ExhibitionVideo item={item} isEager={isEager} />;
  }

  return (
    <img
      src={item.thumbSrc || item.src}
      srcSet={item.thumbSrcSet}
      sizes={item.thumbSrcSet ? '(min-width: 768px) 38vw, 72vw' : undefined}
      alt={item.title}
      width={item.width}
      height={item.height}
      loading={isEager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className="block w-full h-auto object-cover"
    />
  );
}

export default function ExhibitionOverlay({ items }) {
  const activeItems = items?.length ? items : defaultExhibitionItems;
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const videos = Array.from(container.querySelectorAll('video'));
    if (videos.length === 0) return;

    const playVideo = (vid) => {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.play().catch(() => {});
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            playVideo(entry.target);
          } else {
            entry.target.pause();
          }
        });
      },
      { root: null, rootMargin: '250px 0px' }
    );

    videos.forEach((vid) => {
      if (vid.getClientRects().length > 0) {
        playVideo(vid);
      }
      io.observe(vid);
    });

    return () => {
      io.disconnect();
      videos.forEach((vid) => vid.pause());
    };
  }, [activeItems]);

  return (
    <div
      ref={containerRef}
      aria-label="Exhibition"
      className="sf-fade-in w-full overflow-x-clip pt-6 sm:pt-10 lg:pt-12 pb-6 sm:pb-10"
    >
      <h1 className="sr-only">Exhibition — Samir Feikert</h1>
      {/* Desktop / Tablet Continuous Edge-to-Edge Collage Canvas */}
      <div className="hidden md:block relative w-full aspect-[1220/1920]">
        {activeItems.map((item, idx) => {
          const slot = item.collage || {
            left: (idx % 4) * 23 + 3,
            top: Math.floor(idx / 4) * 20 + 2,
            width: 22,
            zIndex: (idx % 6) + 2,
          };

          return (
            <a
              key={item.id}
              href={`/projects/${item.slug}?from=exhibition`}
              aria-label={`${item.title} öffnen`}
              draggable={false}
              style={{
                left: `${slot.left}%`,
                top: `${slot.top}%`,
                width: `${slot.width}%`,
                zIndex: slot.zIndex,
              }}
              className="sf-no-callout group absolute block overflow-hidden bg-ink-tint hover:!z-30 focus-visible:!z-30 transition-transform duration-200 ease-out hover:scale-[1.018] cursor-pointer"
            >
              {renderMedia(item, idx < 7)}
            </a>
          );
        })}
      </div>

      {/* Mobile Continuous Edge-to-Edge Collage Canvas */}
      <div className="md:hidden relative w-full aspect-[390/2240]">
        {activeItems.map((item, idx) => {
          const slot = item.mobileCollage || {
            left: idx % 2 === 0 ? 3 : 48,
            top: idx * 5.6 + 1,
            width: 48,
            zIndex: (idx % 6) + 2,
          };

          return (
            <a
              key={item.id}
              href={`/projects/${item.slug}?from=exhibition`}
              aria-label={`${item.title} öffnen`}
              draggable={false}
              style={{
                left: `${slot.left}%`,
                top: `${slot.top}%`,
                width: `${slot.width}%`,
                zIndex: slot.zIndex,
              }}
              className="sf-no-callout absolute block overflow-hidden bg-ink-tint transition-transform duration-150 ease-out active:scale-[0.985] active:!z-30 focus-visible:!z-30 cursor-pointer"
            >
              {renderMedia(item, idx < 6)}
            </a>
          );
        })}
      </div>
    </div>
  );
}
