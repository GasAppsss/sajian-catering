import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Minus, Plus, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/format.js';
import { resolveMediaUrl } from '../../utils/media.js';

export function AdditionalMenuSection({
  selectedStalls,
  defaultPax = 50,
  onToggleStall,
  onChangeStallPax,
  onProceedToBooking,
}) {
  const { stalls } = useApp();
  const [query, setQuery] = useState('');

  const activeStalls = useMemo(() => stalls.filter((s) => s.isActive !== false), [stalls]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeStalls;
    return activeStalls.filter(
      (s) => s.name.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q)
    );
  }, [activeStalls, query]);

  const selectedSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const st of activeStalls) {
      const entry = selectedStalls[st.id];
      if (entry?.selected) {
        count += 1;
        total += Number(st.price) * Number(entry.pax || defaultPax);
      }
    }
    return { count, total };
  }, [activeStalls, defaultPax, selectedStalls]);

  return (
    <section
      id="additional-menu-section"
      className="sc-container h-full flex flex-col py-4 sm:py-5 min-h-0"
    >
      <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-800 bg-amber-100/80 border border-amber-300/70 px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3 text-amber-600" />
            <span>Additional Menu &amp; Pondokan Live Stall</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark tracking-tight mt-1">
            Lengkapi Jamuan dengan Pondokan Favorit
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari pondokan / stall..."
              aria-label="Cari additional menu"
              className="w-full sm:w-56 h-9 pl-9 pr-3 rounded-xl border border-stone-300 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-800"
            />
          </div>

          <button
            type="button"
            onClick={onProceedToBooking}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-brand-dark hover:opacity-95 text-amber-300 text-xs font-extrabold shadow-sm cursor-pointer transition-all"
          >
            <span>
              {selectedSummary.count > 0
                ? `Booking (${selectedSummary.count} Dipilih • ${formatRupiah(selectedSummary.total)})`
                : 'Lanjut ke Booking & Jadwal'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pt-4 pb-2 pr-0.5">
        {filtered.length === 0 ? (
          <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-stone-200 p-8">
            <UtensilsCrossed className="w-8 h-8 text-stone-300 mb-2" />
            <p className="text-sm font-bold text-stone-700">Additional menu tidak ditemukan</p>
            <p className="text-xs text-stone-500 mt-1">Coba kata kunci lain atau hapus filter pencarian.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((stall) => {
              const isSelected = Boolean(selectedStalls[stall.id]?.selected);
              const stallPax = selectedStalls[stall.id]?.pax || Math.max(40, defaultPax);
              const imgSrc = resolveMediaUrl(stall.imageUrl);

              return (
                <article
                  key={stall.id}
                  className={`group rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col justify-between bg-white ${
                    isSelected
                      ? 'border-amber-400 ring-2 ring-amber-400/35 shadow-lg'
                      : 'border-stone-200/90 hover:border-amber-300 hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={stall.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-stone-900 text-amber-300/80">
                          <UtensilsCrossed className="w-8 h-8 mb-1" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Pondokan Sajian</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-dark/90 text-amber-300 backdrop-blur-sm border border-amber-400/30">
                          Live Stall
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-emerald-950 shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" /> Dipilih
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2.5 right-2.5">
                        <span className="px-2.5 py-1 rounded-xl bg-white/95 text-brand-dark text-xs font-black tabular-nums shadow">
                          +{formatRupiah(stall.price)}
                          <span className="text-[10px] font-semibold text-stone-500">/pax</span>
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <h3 className="font-extrabold text-sm sm:text-base text-brand-dark leading-snug">
                        {stall.name}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                        {stall.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-stone-100">
                    {isSelected ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50/80 p-1">
                          <button
                            type="button"
                            aria-label={`Kurangi porsi ${stall.name}`}
                            onClick={() => onChangeStallPax(stall.id, Math.max(10, stallPax - 10))}
                            className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-black text-brand-dark tabular-nums">
                            {stallPax} pax
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah porsi ${stall.name}`}
                            onClick={() => onChangeStallPax(stall.id, stallPax + 10)}
                            className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleStall(stall.id)}
                          className="h-9 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer transition-colors"
                        >
                          Batalkan
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleStall(stall.id)}
                        className="w-full h-9 rounded-xl bg-brand-dark hover:opacity-95 text-amber-300 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambahkan ke Pesanan</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
