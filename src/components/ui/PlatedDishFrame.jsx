import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { resolveMediaUrl } from '../../utils/media.js';
import { TopDownPlateSVG } from './PlateIllustration.jsx';

const RIM_STYLES = {
  'porcelain-gold': {
    outer:
      'bg-gradient-to-br from-white via-[#FCFBF8] to-[#EDE7DC] ring-1 ring-amber-400/55 shadow-[0_26px_60px_-14px_rgba(6,78,59,0.22),0_10px_24px_-8px_rgba(0,0,0,0.12)]',
    innerRing: 'ring-[2px] ring-amber-400/45 shadow-inner',
    orbit: 'border-amber-500/30',
  },
  'porcelain-pure': {
    outer:
      'bg-gradient-to-br from-white via-[#FAF9F6] to-[#F0EEE9] ring-1 ring-black/[0.06] shadow-[0_24px_55px_-14px_rgba(15,23,42,0.16),0_8px_20px_-8px_rgba(0,0,0,0.08)]',
    innerRing: 'ring-1 ring-stone-200/80 shadow-inner',
    orbit: 'border-stone-300/60',
  },
  'emerald-gold': {
    outer:
      'bg-gradient-to-br from-[#064E3B] via-[#053D2E] to-[#022C22] ring-1 ring-amber-400/60 shadow-[0_26px_60px_-14px_rgba(6,78,59,0.38),0_10px_24px_-8px_rgba(0,0,0,0.2)]',
    innerRing: 'ring-[2px] ring-amber-300/60 shadow-inner',
    orbit: 'border-emerald-700/30',
  },
};

export function PlatedDishFrame({
  src,
  alt,
  plateStyle = 'buffet',
  frameStyle = 'plate-round',
  plateRim = 'porcelain-gold',
  showOrbitRing = true,
  size = 'hero',
  className = '',
  children,
}) {
  const imgSrc = resolveMediaUrl(src);
  const rim = RIM_STYLES[plateRim] || RIM_STYLES['porcelain-gold'];

  if (frameStyle === 'plate-round') {
    if (size === 'thumb') {
      return (
        <div
          className={`relative w-11 h-11 rounded-full p-[3px] shrink-0 transition-transform duration-500 ${rim.outer} ${className}`}
        >
          <div className={`w-full h-full rounded-full overflow-hidden bg-stone-100 ${rim.innerRing}`}>
            {imgSrc ? (
              <img src={imgSrc} alt={alt} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#FAF8F5]">
                <UtensilsCrossed className="w-4 h-4 text-emerald-800/60" />
              </div>
            )}
          </div>
        </div>
      );
    }

    if (size === 'card') {
      return (
        <div
          className={`relative w-full h-44 sm:h-48 flex items-center justify-center bg-gradient-to-b from-[#F8F5EE] via-[#FBF9F5] to-white overflow-hidden ${className}`}
        >
          <div className="pointer-events-none absolute w-40 h-40 rounded-full bg-amber-300/15 blur-2xl" />
          <div className="pointer-events-none absolute bottom-3 w-36 h-4 rounded-full bg-emerald-950/15 blur-md" />
          <div
            className={`relative w-36 h-36 sm:w-40 sm:h-40 rounded-full p-2.5 transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 ${rim.outer}`}
          >
            <div className={`w-full h-full rounded-full overflow-hidden bg-stone-100 ${rim.innerRing}`}>
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#F4F1EA]">
                  <TopDownPlateSVG styleType={plateStyle} size="small" />
                </div>
              )}
            </div>
          </div>
          {children}
        </div>
      );
    }

    if (size === 'drawer') {
      return (
        <div
          className={`relative w-full py-6 flex items-center justify-center rounded-3xl bg-gradient-to-b from-[#F5F1E8] to-[#FAF8F4] overflow-hidden ${className}`}
        >
          {showOrbitRing && (
            <div
              className={`pointer-events-none absolute w-56 h-56 rounded-full border border-dashed animate-rotate-slow ${rim.orbit}`}
            />
          )}
          <div className="pointer-events-none absolute bottom-3 w-44 h-5 rounded-full bg-emerald-950/15 blur-lg" />
          <div className={`relative w-48 h-48 rounded-full p-3 ${rim.outer}`}>
            <div className={`w-full h-full rounded-full overflow-hidden bg-stone-100 ${rim.innerRing}`}>
              {imgSrc ? (
                <img src={imgSrc} alt={alt} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <TopDownPlateSVG styleType={plateStyle} size="medium" />
                </div>
              )}
            </div>
          </div>
          {children}
        </div>
      );
    }

    // Hero size (sculpted luxury circular porcelain plate)
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        {showOrbitRing && (
          <>
            <div
              className={`pointer-events-none absolute w-[310px] h-[310px] sm:w-[376px] sm:h-[376px] rounded-full border border-dashed animate-rotate-slow ${rim.orbit}`}
            />
            <div className="pointer-events-none absolute w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] rounded-full bg-gradient-to-tr from-emerald-800/10 via-amber-400/10 to-transparent blur-2xl" />
          </>
        )}
        <div className="pointer-events-none absolute -bottom-3 w-56 sm:w-64 h-7 rounded-full bg-emerald-950/20 blur-xl animate-dish-shadow" />
        <div
          className={`relative w-[264px] h-[264px] sm:w-[324px] sm:h-[324px] xl:w-[348px] xl:h-[348px] rounded-full p-3.5 sm:p-4 animate-dish-levitate transition-transform duration-700 group-hover:scale-[1.03] group-hover:rotate-2 ${rim.outer}`}
        >
          <div className={`w-full h-full rounded-full overflow-hidden bg-stone-100 relative ${rim.innerRing}`}>
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#F4F1EA]">
                <TopDownPlateSVG styleType={plateStyle} size="large" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/30" />
          </div>
        </div>
        {children}
      </div>
    );
  }

  // Organic Arch or Editorial Card
  const isArch = frameStyle === 'organic-arch';
  const radiusClass = isArch
    ? size === 'thumb'
      ? 'rounded-t-full rounded-b-lg'
      : 'rounded-t-[999px] rounded-b-[28px]'
    : size === 'thumb'
      ? 'rounded-xl'
      : 'rounded-[26px]';

  if (size === 'thumb') {
    return (
      <div className={`relative w-11 h-11 overflow-hidden shrink-0 bg-stone-100 ring-1 ring-black/[0.06] ${radiusClass} ${className}`}>
        {imgSrc ? (
          <img src={imgSrc} alt={alt} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4 text-emerald-800/60" />
          </div>
        )}
      </div>
    );
  }

  if (size === 'card') {
    return (
      <div className={`relative aspect-[16/10] w-full overflow-hidden bg-stone-100 ${isArch ? 'pt-3 px-4 bg-[#F8F5EE]' : ''} ${className}`}>
        <div className={`w-full h-full overflow-hidden ${isArch ? 'rounded-t-[999px] rounded-b-2xl shadow-md ring-2 ring-white' : ''}`}>
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={alt}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#F4F1EA]">
              <TopDownPlateSVG styleType={plateStyle} size="small" />
            </div>
          )}
        </div>
        {children}
      </div>
    );
  }

  const frameDimension =
    size === 'drawer'
      ? 'aspect-[16/10] w-full'
      : isArch
        ? 'w-[270px] sm:w-[310px] aspect-[4/4.3]'
        : 'w-full max-w-[420px] aspect-[4/3]';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        className={`relative ${frameDimension} overflow-hidden p-2 bg-white/95 shadow-[0_24px_60px_-14px_rgba(6,78,59,0.2)] ring-1 ring-amber-400/35 ${
          size === 'hero' ? 'animate-dish-levitate' : ''
        } ${radiusClass}`}
      >
        <div className={`w-full h-full overflow-hidden bg-stone-100 ${radiusClass}`}>
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#F4F1EA]">
              <TopDownPlateSVG styleType={plateStyle} size="large" />
            </div>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
