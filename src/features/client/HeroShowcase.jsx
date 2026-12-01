import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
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
import {
  BubbleSwapStage,
  EASE_SILK,
  SPRING_BUBBLE,
  SPRING_BUBBLE_FLOAT,
} from '../../components/ui/MotionPrimitives.jsx';
import { PlatedDishFrame } from '../../components/ui/PlatedDishFrame.jsx';

function getInitials(name = '') {
  return name
    .replace(/^Chef\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'SC';
}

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

  const displaySettings = config?.displaySettings || {
    frameStyle: 'plate-round',
    plateRim: 'porcelain-gold',
    showOrbitRing: true,
  };

  const matchedChef = useMemo(() => {
    const list = config?.chefs || [];
    const targetName = String(currentShowPkg?.chefName || '').trim().toLowerCase();
    return list.find((c) => c.name.trim().toLowerCase() === targetName) || null;
  }, [config?.chefs, currentShowPkg?.chefName]);

  const [slideDir, setSlideDir] = useState(1);
  const [rightCardTab, setRightCardTab] = useState('overview');
  const [videoModalPkg, setVideoModalPkg] = useState(null);

  const handleSelect = (idx) => {
    setSlideDir(idx >= activeIndex ? 1 : -1);
    onSelectIndex(idx);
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

  if (!currentShowPkg) {
    return (
      <section className="sc-container h-full flex items-center justify-center py-10">
        <div className="surface-glass rounded-[28px] p-8 text-center max-w-md space-y-3">
          <h2 className="text-lg font-extrabold text-brand-dark">Katalog Paket Sedang Disiapkan</h2>
          <p className="text-xs text-stone-600">
            Silakan buka tab Menu Paket atau hubungi Admin untuk mengaktifkan paket catering unggulan.
          </p>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark text-amber-300 text-xs font-extrabold cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Buka Menu Paket</span>
          </button>
        </div>
      </section>
    );
  }
  const isLiked = Boolean(likedIds[currentShowPkg.id]);
  const chefPhotoSrc = resolveMediaUrl(matchedChef?.photoUrl || '');

  return (
    <section
      id="hero-showcase-section"
      className="relative h-full overflow-y-auto lg:overflow-hidden flex flex-col justify-between"
    >
      <div className="sc-container flex-1 min-h-0 flex items-center py-4 lg:py-2 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center w-full">
          {/* Left: Sculpted Plated Dish Showcase with Buoyant Air-Bubble Arc Spring */}
          <div className="lg:col-span-5 flex items-center justify-center relative py-2">
            <motion.div
              key={`${currentShowPkg.id}-${displaySettings.frameStyle}-${displaySettings.plateRim}`}
              initial={{
                opacity: 0.01,
                x: slideDir * 44,
                y: 16,
                rotate: displaySettings.frameStyle === 'plate-round' ? slideDir * 18 : 0,
                scale: 0.86,
              }}
              animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
              transition={{
                x: SPRING_BUBBLE_FLOAT,
                y: SPRING_BUBBLE_FLOAT,
                rotate: SPRING_BUBBLE_FLOAT,
                scale: SPRING_BUBBLE_FLOAT,
                opacity: { duration: 0.26, ease: EASE_SILK },
              }}
              whileHover={{ scale: 1.04, y: -6 }}
              whileTap={{ scaleX: 1.05, scaleY: 0.94 }}
              onClick={() => handleSelect(activeIndex + 1)}
              title="Klik hidangan untuk memutar ke paket berikutnya"
              className="group relative cursor-pointer"
            >
              <PlatedDishFrame
                src={currentShowPkg.imageUrl}
                alt={currentShowPkg.name}
                plateStyle={currentShowPkg.plateStyle}
                frameStyle={displaySettings.frameStyle}
                plateRim={displaySettings.plateRim}
                showOrbitRing={displaySettings.showOrbitRing !== false}
                size="hero"
              >
                {/* Floating Frosted Glass Category & Rating Badges (staggered buoyant bob) */}
                <div className="absolute -top-1 left-2 sm:left-0 z-20 flex items-center gap-1.5 animate-badge-bob">
                  <span className="px-3 py-1 rounded-full bg-brand-dark/95 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-md">
                    {currentShowPkg.category}
                  </span>
                </div>

                <div className="absolute top-3 -right-1 sm:right-0 z-20 animate-badge-bob-delayed">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-amber-800 text-xs font-black shadow-lg ring-1 ring-black/[0.05]">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {currentShowPkg.rating || '4.9'}
                  </span>
                </div>

                <div className="absolute -bottom-2 inset-x-0 z-20 flex items-center justify-center gap-2 animate-badge-bob">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/95 backdrop-blur-md text-brand-dark px-3.5 py-1 rounded-full shadow-md ring-1 ring-black/[0.05]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Halal MUI &amp; SLHS
                    <span className="text-stone-300">•</span>
                    <span className="text-amber-700 tabular-nums">
                      {activeIndex + 1}/{activePackages.length}
                    </span>
                  </span>
                </div>
              </PlatedDishFrame>
            </motion.div>
          </div>

          {/* Center: Ultra-Clean Editorial Typography & Elastic Bubble Actions */}
          <div className="lg:col-span-4 text-center lg:text-left flex flex-col items-center lg:items-start justify-center">
            <motion.div
              key={currentShowPkg.id}
              initial={{ opacity: 0.01, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                y: SPRING_BUBBLE_FLOAT,
                scale: SPRING_BUBBLE_FLOAT,
                opacity: { duration: 0.24, ease: EASE_SILK },
              }}
              className="flex flex-col items-center lg:items-start space-y-3.5 w-full"
            >
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-[11px] font-bold ring-1 ring-amber-400/30">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>{currentShowPkg.rankLabel || '#1 Paket Pilihan Sajian'}</span>
                  </span>
                  {config?.brand?.badgeText && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-950/[0.06] text-emerald-900 text-[10px] font-extrabold uppercase tracking-widest">
                      {config.brand.badgeText}
                    </span>
                  )}
                </div>

                <h1 className="leading-[1.04] tracking-tight">
                  <span className="block text-2xl sm:text-3xl xl:text-[34px] font-light text-stone-500 uppercase tracking-[0.06em]">
                    {splitTitle.line1}
                  </span>
                  <span className="block text-3xl sm:text-4xl xl:text-[42px] font-black text-brand-dark uppercase tracking-tight mt-0.5">
                    {splitTitle.line2}
                  </span>
                </h1>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="px-4 py-1.5 rounded-full bg-brand-dark text-amber-300 font-extrabold text-sm sm:text-base shadow-md shadow-emerald-950/15 tabular-nums">
                    {formatRupiah(currentShowPkg.price)}
                    <span className="text-xs font-normal text-emerald-200/90"> / pax</span>
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-white/90 ring-1 ring-black/[0.05] text-stone-700 text-xs font-bold shadow-sm">
                    Min. {currentShowPkg.minOrder} Pax
                  </span>
                </div>

                {currentShowPkg.servingNote && (
                  <p className="text-xs text-stone-500 font-medium max-w-md leading-relaxed">
                    {currentShowPkg.servingNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
                    transition={SPRING_BUBBLE}
                    onClick={() => onSelectPackageForBooking(currentShowPkg)}
                    className="inline-flex items-center gap-2 py-2.5 rounded-full bg-brand-dark text-amber-300 font-extrabold text-xs shadow-lg shadow-emerald-950/20 ring-1 ring-amber-400/30 cursor-pointer whitespace-nowrap px-5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                    <span>Pesan Paket Ini</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
                    transition={SPRING_BUBBLE}
                    onClick={onOpenCatalog}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/90 hover:bg-white text-brand-dark ring-1 ring-black/[0.06] shadow-sm font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Lihat Katalog</span>
                  </motion.button>

                  {config?.featureFlags?.enableVideoPreview !== false && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
                      transition={SPRING_BUBBLE}
                      onClick={() => setVideoModalPkg(currentShowPkg)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-amber-100/75 hover:bg-amber-100 text-amber-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3 fill-current text-amber-700" />
                      <span>Setup</span>
                    </motion.button>
                  )}
                </div>
            </motion.div>
          </div>

          {/* Right: Ultra-Clean Floating Glass Info Card with Chef Avatar */}
          <div className="lg:col-span-3 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm surface-glass rounded-[26px] p-5 space-y-3.5">
              <div className="grid grid-cols-3 border-b border-stone-200/70">
                {[
                  { id: 'overview', label: 'Chef' },
                  { id: 'ingredients', label: `Menu (${currentShowPkg.items?.length || 0})` },
                  { id: 'specs', label: 'Fasilitas' },
                ].map((tab) => {
                  const isActive = rightCardTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRightCardTab(tab.id)}
                      className={`text-xs font-bold pb-2.5 transition-colors relative cursor-pointer text-center truncate ${
                        isActive ? 'text-brand-dark' : 'text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      {tab.label}
                      {isActive && (
                        <motion.span
                          layoutId="hero-card-tab"
                          transition={SPRING_BUBBLE}
                          className="absolute -bottom-px left-2 right-2 h-0.5 bg-amber-500 rounded-full"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <BubbleSwapStage swapKey={`${currentShowPkg.id}-${rightCardTab}`}>
                  {rightCardTab === 'overview' && (
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-3">
                        {chefPhotoSrc ? (
                          <img
                            src={chefPhotoSrc}
                            alt={currentShowPkg.chefName}
                            className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400/50 shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-dark to-emerald-700 text-amber-300 font-black text-xs flex items-center justify-center ring-2 ring-amber-400/40 shadow-sm shrink-0">
                            {getInitials(currentShowPkg.chefName)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-brand-dark leading-snug truncate">
                            {currentShowPkg.chefName}
                          </h3>
                          <p className="text-[11px] font-semibold text-amber-700 line-clamp-1">
                            {currentShowPkg.chefTitle}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-4">
                        &ldquo;{currentShowPkg.chefQuote}&rdquo;
                      </p>
                      <div className="pt-2.5 flex items-center justify-between border-t border-stone-200/60">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => toggleLikePackage(currentShowPkg.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                            isLiked
                              ? 'bg-brand-dark text-amber-300 shadow-sm'
                              : 'bg-stone-100/90 hover:bg-amber-100/70 text-stone-700'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{currentShowPkg.likes || 0} Suka</span>
                        </motion.button>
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
                      <ul className="space-y-1.5 max-h-40 overflow-y-auto clean-scroll pr-1">
                        {(currentShowPkg.items || []).map((item, i) => (
                          <li
                            key={i}
                            className="text-[11px] text-stone-700 flex items-center gap-2 bg-[#FBF9F5] px-3 py-1.5 rounded-xl ring-1 ring-black/[0.03]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="font-medium truncate">{item}</span>
                          </li>
                        ))}
                      </ul>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onSelectPackageForBooking(currentShowPkg)}
                        className="w-full py-2 px-3 rounded-full bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span>Hitung Estimasi</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  )}

                  {rightCardTab === 'specs' && (
                    <div className="space-y-2.5">
                      <ul className="space-y-1.5 max-h-28 overflow-y-auto clean-scroll pr-1">
                        {(currentShowPkg.equipment || []).map((eq, i) => (
                          <li key={i} className="text-[11px] text-stone-700 flex items-start gap-2">
                            <Package className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{eq}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-stone-200/60">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-1.5 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Alergen:
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {(currentShowPkg.allergens?.length ? currentShowPkg.allergens : ['Bebas alergen umum']).map((al) => (
                            <span
                              key={al}
                              className="text-[10px] font-semibold bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded-full ring-1 ring-amber-300/50"
                            >
                              {al}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
              </BubbleSwapStage>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Glass Plate Dock */}
      <div className="sc-container pb-3 pt-1 relative z-20 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center gap-2 sm:gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.12, y: -1 }}
            whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
            transition={SPRING_BUBBLE}
            aria-label="Paket sebelumnya"
            onClick={() => handleSelect(activeIndex - 1)}
            className="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white/85 hover:bg-brand-dark text-stone-600 hover:text-amber-300 ring-1 ring-black/[0.06] shadow-sm items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>

          <div className="flex-1 min-w-0 flex items-stretch justify-start gap-2 overflow-x-auto py-1.5 px-1.5 no-scrollbar snap-x snap-mandatory bg-white/65 backdrop-blur-xl rounded-full ring-1 ring-black/[0.04] shadow-[0_8px_28px_-10px_rgba(6,78,59,0.1)]">
            {activePackages.map((pkg, idx) => {
              const isActive = idx === activeIndex;
              return (
                <motion.button
                  key={pkg.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_BUBBLE}
                  onClick={() => handleSelect(idx)}
                  className="group relative snap-start shrink-0 w-[150px] lg:flex-1 lg:min-w-[136px] flex items-center gap-2 text-left px-2 py-1.5 rounded-full cursor-pointer transition-colors"
                >
                  {isActive && (
                    <motion.span
                      layoutId="hero-dock-active"
                      transition={SPRING_BUBBLE}
                      className="absolute inset-0 rounded-full bg-white shadow-md ring-1 ring-amber-400/60"
                    />
                  )}
                  <PlatedDishFrame
                    src={pkg.imageUrl}
                    alt={pkg.name}
                    plateStyle={pkg.plateStyle}
                    frameStyle={displaySettings.frameStyle}
                    plateRim={displaySettings.plateRim}
                    size="thumb"
                    className={`relative z-10 ${isActive ? 'scale-105' : 'group-hover:scale-105'}`}
                  />
                  <div className="relative z-10 min-w-0 pr-1">
                    <span
                      className={`block text-[11px] leading-tight line-clamp-1 ${
                        isActive ? 'font-extrabold text-brand-dark' : 'font-semibold text-stone-600 group-hover:text-brand-dark'
                      }`}
                    >
                      {pkg.name}
                    </span>
                    <span className={`block mt-0.5 text-[10px] font-bold tabular-nums ${isActive ? 'text-amber-700' : 'text-stone-400'}`}>
                      {formatRupiah(pkg.price)}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.12, y: -1 }}
            whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
            transition={SPRING_BUBBLE}
            aria-label="Paket berikutnya"
            onClick={() => handleSelect(activeIndex + 1)}
            className="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white/85 hover:bg-brand-dark text-stone-600 hover:text-amber-300 ring-1 ring-black/[0.06] shadow-sm items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      <Modal isOpen={Boolean(videoModalPkg)} onClose={() => setVideoModalPkg(null)} maxWidth="max-w-xl">
        {videoModalPkg && (
          <div className="bg-brand-dark text-white rounded-3xl overflow-hidden shadow-2xl border border-amber-400/40">
            <div className="p-5 bg-black/20 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-brand-accent text-brand-dark flex items-center justify-center">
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
                className="p-1.5 rounded-full text-emerald-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="rounded-2xl bg-black/25 border border-white/15 p-4 flex flex-col sm:flex-row items-center gap-4">
                <PlatedDishFrame
                  src={videoModalPkg.imageUrl}
                  alt={videoModalPkg.name}
                  plateStyle={videoModalPkg.plateStyle}
                  frameStyle={displaySettings.frameStyle}
                  plateRim={displaySettings.plateRim}
                  size="thumb"
                  className="w-20 h-20"
                />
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
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-emerald-200 hover:text-white cursor-pointer"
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
                  className="px-5 py-2.5 rounded-full bg-brand-accent text-brand-dark font-extrabold text-xs flex items-center gap-2 cursor-pointer"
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
