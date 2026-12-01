import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Search, ShoppingBag, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/format.js';
import { resolveMediaUrl } from '../../utils/media.js';
import { TopDownPlateSVG } from '../../components/ui/PlateIllustration.jsx';

const CATEGORY_ACCENTS = {
  Prasmanan: 'bg-emerald-950/85 text-amber-300 border-amber-400/40',
  'Nasi Box': 'bg-amber-950/85 text-amber-200 border-amber-400/40',
  Tumpeng: 'bg-yellow-950/85 text-yellow-200 border-yellow-400/40',
  'Live Stall': 'bg-rose-950/85 text-rose-200 border-rose-400/40',
  'Snack Box': 'bg-teal-950/85 text-teal-200 border-teal-400/40',
};

export function PackageCatalogSection({ onSelectPackageForBooking, onOpenDetailDrawer }) {
  const { packages, config } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');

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
      <div className="shrink-0 flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-4 border-b border-stone-200/80">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-900 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Koleksi Sajian &amp; Spesifikasi
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark tracking-tight mt-1">
            Katalog Paket Catering Pilihan
          </h2>
        </div>

        {config?.featureFlags?.enableCatalogFilter !== false && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-3 h-9 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-brand-dark text-amber-300 shadow-sm'
                      : 'bg-white border border-stone-200 text-stone-600 hover:border-amber-400 hover:text-brand-dark'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari paket atau lauk..."
                aria-label="Cari paket atau menu"
                className="w-full sm:w-56 h-9 pl-9 pr-3 rounded-xl border border-stone-300 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pt-4 pb-2 pr-0.5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filtered.map((pkg) => {
            const badgeClass = CATEGORY_ACCENTS[pkg.category] || CATEGORY_ACCENTS.Prasmanan;
            const imgSrc = resolveMediaUrl(pkg.imageUrl);
            return (
              <article
                key={pkg.id}
                className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={pkg.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F4F1EA]">
                        <TopDownPlateSVG styleType={pkg.plateStyle} size="medium" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${badgeClass}`}
                      >
                        {pkg.category}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/95 text-[11px] font-black text-amber-800 shadow-sm">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {pkg.rating}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <h3 className="font-extrabold text-base leading-tight drop-shadow-sm">{pkg.name}</h3>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {pkg.servingNote && (
                      <p className="text-[11px] leading-snug font-semibold text-amber-900 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1.5 rounded-lg line-clamp-2">
                        {pkg.servingNote}
                      </p>
                    )}

                    <ul className="space-y-1 text-xs text-stone-600">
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

                <div className="px-4 pb-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-black text-brand-dark tabular-nums leading-none">
                      {formatRupiah(pkg.price)}
                      <span className="text-[11px] font-normal text-stone-500">/pax</span>
                    </p>
                    <p className="text-[10px] text-stone-500 font-semibold mt-0.5">Min. {pkg.minOrder} pax</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenDetailDrawer(pkg)}
                      className="inline-flex items-center justify-center gap-1 h-9 px-3 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-amber-50 hover:border-amber-400 text-stone-800 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-700" />
                      <span>Detail Lengkap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPackageForBooking(pkg)}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-brand-dark hover:opacity-95 text-amber-300 font-extrabold text-xs shadow-sm cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Pilih</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
