import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Eye, Search, ShoppingBag, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/format.js';
import { SPRING_BUBBLE, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives.jsx';
import { PlatedDishFrame } from '../../components/ui/PlatedDishFrame.jsx';

export function PackageCatalogSection({ onSelectPackageForBooking, onOpenDetailDrawer }) {
  const { packages, config } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');

  const displaySettings = config?.displaySettings || {
    frameStyle: 'plate-round',
    plateRim: 'porcelain-gold',
    showOrbitRing: true,
  };

  const activePackages = useMemo(() => packages.filter((p) => p.isActive !== false), [packages]);
  const categories = useMemo(
    () => ['Semua', ...Array.from(new Set(activePackages.map((p) => p.category)))],
    [activePackages]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activePackages.filter((pkg) => {
      const catOk = selectedCategory === 'Semua' || pkg.category === selectedCategory;
      const qOk =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q) ||
        (pkg.items || []).some((it) => it.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [activePackages, query, selectedCategory]);

  return (
    <section
      id="catalog-section"
      className="sc-container h-full flex flex-col py-4 sm:py-5 min-h-0"
    >
      <div className="shrink-0 flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-4 border-b border-stone-200/65">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800">
            Koleksi Sajian &amp; Spesifikasi
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark tracking-tight mt-0.5">
            Katalog Paket Catering Pilihan
          </h2>
        </div>

        {config?.featureFlags?.enableCatalogFilter !== false && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
            <div className="flex gap-1 overflow-x-auto no-scrollbar bg-stone-100/85 p-1 rounded-full ring-1 ring-black/[0.04]">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative shrink-0 px-3.5 h-8 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      isActive ? 'text-amber-300' : 'text-stone-600 hover:text-brand-dark'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalog-cat-pill"
                        transition={SPRING_BUBBLE}
                        className="absolute inset-0 rounded-full bg-brand-dark shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari paket atau lauk..."
                aria-label="Cari paket atau menu"
                className="w-full sm:w-52 h-9 pl-9 pr-3.5 rounded-full bg-white/90 ring-1 ring-black/[0.06] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-800 shadow-sm"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto clean-scroll pt-4 pb-2 pr-1">
        <StaggerGrid
          key={`${selectedCategory}-${query}`}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filtered.map((pkg, idx) => (
            <StaggerItem key={pkg.id} index={idx}>
              <motion.article
                whileHover={{ y: -6, scale: 1.016 }}
                whileTap={{ scale: 0.985 }}
                transition={SPRING_BUBBLE}
                className="group surface-card-soft rounded-[26px] overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <PlatedDishFrame
                    src={pkg.imageUrl}
                    alt={pkg.name}
                    plateStyle={pkg.plateStyle}
                    frameStyle={displaySettings.frameStyle}
                    plateRim={displaySettings.plateRim}
                    showOrbitRing={displaySettings.showOrbitRing !== false}
                    size="card"
                  >
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-brand-dark ring-1 ring-black/[0.05] shadow-sm">
                        {pkg.category}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[11px] font-black text-amber-800 ring-1 ring-black/[0.05] shadow-sm">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {pkg.rating}
                      </span>
                    </div>
                  </PlatedDishFrame>

                  <div className="px-5 pt-3 pb-4 space-y-2.5">
                    <div>
                      <h3 className="font-extrabold text-base text-brand-dark leading-snug">{pkg.name}</h3>
                      <p className="text-[11px] text-amber-700 font-semibold mt-0.5">{pkg.chefName}</p>
                    </div>

                    {pkg.servingNote && (
                      <p className="text-[11px] leading-snug font-medium text-stone-500 bg-[#FBF9F5] px-3 py-1.5 rounded-xl line-clamp-2">
                        {pkg.servingNote}
                      </p>
                    )}

                    <ul className="space-y-1 text-xs text-stone-600 pt-0.5">
                      {(pkg.items || []).slice(0, 3).map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{item}</span>
                        </li>
                      ))}
                      {(pkg.items?.length || 0) > 3 && (
                        <li className="text-[11px] font-bold text-emerald-800 pl-[22px]">
                          +{pkg.items.length - 3} menu pelengkap lainnya
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-black text-brand-dark tabular-nums leading-none">
                      {formatRupiah(pkg.price)}
                      <span className="text-[11px] font-normal text-stone-400">/pax</span>
                    </p>
                    <p className="text-[10px] text-stone-400 font-semibold mt-0.5">Min. {pkg.minOrder} pax</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
                      transition={SPRING_BUBBLE}
                      onClick={() => onOpenDetailDrawer(pkg)}
                      className="inline-flex items-center justify-center gap-1 h-9 px-3 rounded-full bg-stone-100/90 hover:bg-amber-50 text-stone-700 hover:text-brand-dark font-bold text-xs transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-700" />
                      <span>Detail Lengkap</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
                      transition={SPRING_BUBBLE}
                      onClick={() => onSelectPackageForBooking(pkg)}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-brand-dark hover:opacity-95 text-amber-300 font-extrabold text-xs shadow-sm cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Pilih</span>
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
