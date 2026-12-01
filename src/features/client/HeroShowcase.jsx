import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Package,
  Play,
  ShieldCheck,
  ShoppingBag,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah, getSplitTitle } from '../../utils/format.js';
import { resolveMediaUrl } from '../../utils/media.js';
import { Modal } from '../../components/ui/Modal.jsx';
import { TopDownPlateSVG } from '../../components/ui/PlateIllustration.jsx';
import { FloatingOrbs, MagneticButton } from '../../components/ui/Reveal.jsx';

export function HeroShowcase({
  activeIndex,
  onSelectIndex,
  onSelectPackageForBooking,
  onOpenCatalog,
}) {
  const { packages, likedIds, toggleLikePackage, config } = useApp();
  const activePackages = useMemo(() => packages.filter((p) => p.isActive !== false), [packages]);
  const currentShowPkg = activePackages[activeIndex] || activePackages[0] || packages[0];
  const splitTitle = useMemo(() => getSplitTitle(currentShowPkg), [currentShowPkg]);

  const [animTriggerKey, setAnimTriggerKey] = useState(0);
  const [rightCardTab, setRightCardTab] = useState('overview');
  const [videoModalPkg, setVideoModalPkg] = useState(null);

  const handleSelect = (idx) => {
    onSelectIndex(idx);
    setAnimTriggerKey((p) => p + 1);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') handleSelect(activeIndex + 1);
      else if (e.key === 'ArrowLeft') handleSelect(activeIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!currentShowPkg) return null;
  const isLiked = Boolean(likedIds[currentShowPkg.id]);
  const heroImageSrc = resolveMediaUrl(currentShowPkg.imageUrl);

  return (
    <section
      id="hero-showcase-section"
      className="relative h-full overflow-y-auto lg:overflow-hidden bg-gradient-to-br from-[#F7F5F0] via-[#EFECE4] to-[#E6E1D5] flex flex-col justify-between"
    >
      <FloatingOrbs />

      <div key={`ribbon-${animTriggerKey}`} className="pointer-events-none absolute inset-0 overflow-hidden z-0 animate-ribbon-arc">
        <svg viewBox="0 0 1440 800" fill="none" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sajianArcGrad" x1="65%" y1="0%" x2="15%" y2="75%">
              <stop offset="0%" stopColor={currentShowPkg.accentTint || '#064E3B'} stopOpacity="0.14" />
              <stop offset="55%" stopColor="#D97706" stopOpacity="0.12" />
              <stop offset="100%" stopColor={currentShowPkg.accentTint || '#064E3B'} stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <path
            d="M 780 -80 C 660 180, 460 360, 260 390 C 140 408, 95 310, 150 220 C 220 110, 450 60, 560 -80 Z"
            fill="url(#sajianArcGrad)"
          />
        </svg>
      </div>

      <div className="sc-container flex-1 min-h-0 flex items-center py-4 lg:py-3 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center w-full">
          {/* Left: Realistic Editorial Dish Photography */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div
              key={`plate-${animTriggerKey}`}
              onClick={() => handleSelect(activeIndex + 1)}
              title="Klik foto untuk melihat paket unggulan berikutnya"
              className="group relative w-full max-w-[440px] cursor-pointer animate-card-reveal"
            >
              {heroImageSrc ? (
                <div className="relative aspect-[4/3] w-full rounded-[26px] overflow-hidden shadow-[0_24px_60px_rgba(6,78,59,0.22)] border-[3px] border-white/95 ring-1 ring-amber-400/40 bg-stone-200">
                  <img
                    src={heroImageSrc}
                    alt={currentShowPkg.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-brand-dark/90 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-sm border border-amber-400/40">
                      {currentShowPkg.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-amber-800 text-[11px] font-black shadow-sm">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {currentShowPkg.rating || '4.9'}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      Halal MUI &amp; SLHS Certified
                    </span>
                    <span className="text-[10px] font-bold bg-white/90 text-brand-dark px-2.5 py-1 rounded-full shadow">
                      {activeIndex + 1} / {activePackages.length}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-6">
                  <TopDownPlateSVG styleType={currentShowPkg.plateStyle || 'buffet'} size="large" />
                </div>
              )}
            </div>
          </div>

          {/* Center: Editorial Copy & Primary Actions */}
          <div className="lg:col-span-4 text-center lg:text-left flex flex-col items-center lg:items-start justify-center space-y-3">
            <div
              key={`rank-${animTriggerKey}`}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2 animate-title-top"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-600/30 text-amber-900 text-[11px] font-bold">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>{currentShowPkg.rankLabel || '#1 Paket Pilihan Sajian'}</span>
              </span>
              {config?.brand?.badgeText && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-brand-dark text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                  {config.brand.badgeText}
                </span>
              )}
            </div>

            <div className="overflow-hidden">
              <h1 className="leading-[1.06] tracking-tight">
                <span
                  key={`line1-${animTriggerKey}`}
                  className="block text-2xl sm:text-3xl xl:text-[34px] font-extralight text-stone-700 uppercase animate-title-top"
                >
                  {splitTitle.line1}
                </span>
                <span
                  key={`line2-${animTriggerKey}`}
                  className="block text-3xl sm:text-4xl xl:text-[42px] font-black text-brand-dark uppercase tracking-tight mt-0.5 animate-title-bottom"
                >
                  {splitTitle.line2}
                </span>
              </h1>
            </div>

            <div
              key={`price-${animTriggerKey}`}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2 animate-card-reveal"
            >
              <span className="px-3.5 py-1 rounded-xl bg-brand-dark text-amber-400 font-extrabold text-sm sm:text-base shadow-sm tabular-nums">
                {formatRupiah(currentShowPkg.price)}
                <span className="text-xs font-normal text-emerald-200"> / pax</span>
              </span>
              <span className="px-3 py-1 rounded-xl bg-white/90 border border-stone-300 text-stone-700 text-xs font-bold">
                Min. {currentShowPkg.minOrder} Pax
              </span>
            </div>

            {currentShowPkg.servingNote && (
              <p className="text-xs text-stone-600 font-medium max-w-md">{currentShowPkg.servingNote}</p>
            )}

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
              <MagneticButton
                type="button"
                onClick={() => onSelectPackageForBooking(currentShowPkg)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-dark text-amber-300 font-extrabold text-xs shadow-lg border border-amber-500/40 transition-all animate-glow whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                <span>Pesan Paket Ini</span>
              </MagneticButton>

              <button
                type="button"
                onClick={onOpenCatalog}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/90 hover:bg-white text-brand-dark border border-stone-300 shadow-sm font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-emerald-700" />
                <span>Lihat Katalog</span>
              </button>

              {config?.featureFlags?.enableVideoPreview !== false && (
                <button
                  type="button"
                  onClick={() => setVideoModalPkg(currentShowPkg)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300/80 font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-current text-amber-700" />
                  <span>Setup</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Compact Interactive Details Card */}
          <div className="lg:col-span-3 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm bg-white/92 backdrop-blur-xl rounded-2xl border border-white shadow-[0_18px_45px_rgba(6,78,59,0.08)] p-4 sm:p-5 space-y-3">
              <div className="grid grid-cols-3 border-b border-stone-200/80">
                {[
                  { id: 'overview', label: 'Chef' },
                  { id: 'ingredients', label: `Menu (${currentShowPkg.items?.length || 0})` },
                  { id: 'specs', label: 'Fasilitas' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRightCardTab(tab.id)}
                    className={`text-xs font-bold pb-2.5 transition-all relative cursor-pointer text-center truncate ${
                      rightCardTab === tab.id ? 'text-brand-dark' : 'text-stone-400 hover:text-stone-700'
                    }`}
                  >
                    {tab.label}
                    {rightCardTab === tab.id && (
                      <span className="absolute -bottom-px left-2 right-2 h-0.5 bg-amber-500 rounded-full animate-grow-x" />
                    )}
                  </button>
                ))}
              </div>

              <div key={`card-${animTriggerKey}-${rightCardTab}`} className="animate-card-reveal">
                {rightCardTab === 'overview' && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-brand-dark leading-snug">{currentShowPkg.chefName}</h3>
                      <p className="text-[11px] font-semibold text-amber-800">{currentShowPkg.chefTitle}</p>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-4">{currentShowPkg.chefQuote}</p>
                    <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => toggleLikePackage(currentShowPkg.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isLiked
                            ? 'bg-brand-primary text-amber-300 shadow-sm'
                            : 'bg-stone-100 hover:bg-amber-100/70 text-stone-700'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{currentShowPkg.likes || 0} Suka</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRightCardTab('ingredients')}
                        className="text-xs font-bold text-emerald-800 hover:text-amber-700 flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Lihat Lauk</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {rightCardTab === 'ingredients' && (
                  <div className="space-y-2.5">
                    <ul className="space-y-1 max-h-40 overflow-y-auto pr-1">
                      {(currentShowPkg.items || []).map((item, i) => (
                        <li
                          key={i}
                          className="text-[11px] text-stone-700 flex items-center gap-1.5 bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-200/70"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="font-medium truncate">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => onSelectPackageForBooking(currentShowPkg)}
                      className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <span>Hitung Estimasi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {rightCardTab === 'specs' && (
                  <div className="space-y-2.5">
                    <ul className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                      {(currentShowPkg.equipment || []).map((eq, i) => (
                        <li key={i} className="text-[11px] text-stone-700 flex items-start gap-1.5">
                          <Package className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{eq}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-stone-100">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Alergen:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(currentShowPkg.allergens?.length ? currentShowPkg.allergens : ['Bebas alergen umum']).map((al) => (
                          <span
                            key={al}
                            className="text-[10px] font-semibold bg-amber-50 border border-amber-200 text-amber-900 px-2 py-0.5 rounded-full"
                          >
                            {al}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Photo Carousel Strip */}
      <div className="sc-container pb-3 pt-1 relative z-20 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Paket sebelumnya"
            onClick={() => handleSelect(activeIndex - 1)}
            className="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white/90 hover:bg-brand-dark text-stone-700 hover:text-amber-400 border border-stone-300 shadow-sm items-center justify-center transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0 flex items-stretch justify-start gap-2 overflow-x-auto py-1.5 px-1 no-scrollbar snap-x snap-mandatory">
            {activePackages.map((pkg, idx) => {
              const isActive = idx === activeIndex;
              const thumbSrc = resolveMediaUrl(pkg.imageUrl);
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`group relative snap-start shrink-0 w-[148px] lg:flex-1 lg:min-w-[138px] flex items-center gap-2 text-left transition-all duration-300 p-1.5 rounded-2xl cursor-pointer ${
                    isActive
                      ? 'bg-white shadow-lg border-2 border-amber-400 -translate-y-0.5'
                      : 'bg-white/65 hover:bg-white border-2 border-transparent hover:border-stone-200'
                  }`}
                >
                  {thumbSrc ? (
                    <img
                      src={thumbSrc}
                      alt={pkg.name}
                      className="w-10 h-10 rounded-xl object-cover shrink-0 border border-stone-200"
                    />
                  ) : (
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">
                      <TopDownPlateSVG styleType={pkg.plateStyle} size="small" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <span
                      className={`block text-[11px] leading-tight line-clamp-2 ${
                        isActive ? 'font-extrabold text-brand-dark' : 'font-semibold text-stone-700'
                      }`}
                    >
                      {pkg.name}
                    </span>
                    <span className={`block mt-0.5 text-[10px] font-bold tabular-nums ${isActive ? 'text-amber-700' : 'text-stone-500'}`}>
                      {formatRupiah(pkg.price)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Paket berikutnya"
            onClick={() => handleSelect(activeIndex + 1)}
            className="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white/90 hover:bg-brand-dark text-stone-700 hover:text-amber-400 border border-stone-300 shadow-sm items-center justify-center transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Modal isOpen={Boolean(videoModalPkg)} onClose={() => setVideoModalPkg(null)} maxWidth="max-w-xl">
        {videoModalPkg && (
          <div className="bg-brand-dark text-white rounded-3xl overflow-hidden shadow-2xl border border-amber-400/40">
            <div className="p-5 bg-black/20 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-brand-accent text-brand-dark flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current" />
                </span>
                <div>
                  <h3 className="font-extrabold text-base text-white">Standar Setup: {videoModalPkg.name}</h3>
                  <p className="text-xs text-emerald-300">
                    Dokumentasi Setup: {videoModalPkg.videoDuration || '02:00'} • {videoModalPkg.servingNote}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup modal detail"
                onClick={() => setVideoModalPkg(null)}
                className="p-1.5 rounded-lg text-emerald-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="rounded-2xl bg-black/25 border border-white/15 p-4 flex flex-col sm:flex-row items-center gap-4">
                {videoModalPkg.imageUrl ? (
                  <img
                    src={resolveMediaUrl(videoModalPkg.imageUrl)}
                    alt={videoModalPkg.name}
                    className="w-28 h-24 rounded-xl object-cover border border-amber-400/40 shrink-0"
                  />
                ) : (
                  <TopDownPlateSVG styleType={videoModalPkg.plateStyle} size="small" />
                )}
                <div className="space-y-1 text-center sm:text-left">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-brand-accent text-brand-dark">
                    Kurasi Eksklusif
                  </span>
                  <h4 className="text-base font-extrabold text-white">{videoModalPkg.chefName}</h4>
                  <p className="text-xs text-emerald-200 leading-relaxed">{videoModalPkg.chefQuote}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Fasilitas &amp; Perlengkapan Penyajian:
                </p>
                {(videoModalPkg.videoHighlights || videoModalPkg.equipment || []).map((hl, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm bg-white/10 border border-white/10 px-3.5 py-2.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVideoModalPkg(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-200 hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = videoModalPkg;
                    setVideoModalPkg(null);
                    onSelectPackageForBooking(target);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-brand-accent text-brand-dark font-extrabold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Pesan Paket Ini</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
