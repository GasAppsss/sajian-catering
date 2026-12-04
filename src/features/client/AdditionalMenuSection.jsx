import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Minus, Plus, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/format.js';
import { SPRING_BUBBLE, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives.jsx';
import { PlatedDishFrame } from '../../components/ui/PlatedDishFrame.jsx';

export function AdditionalMenuSection({
  selectedStalls,
  defaultPax = 50,
  onToggleStall,
  onChangeStallPax,
  onProceedToBooking,
}) {
  const { stalls, config } = useApp();
  const [query, setQuery] = useState('');

  const displaySettings = config?.displaySettings || {
    frameStyle: 'plate-round',
    plateRim: 'porcelain-gold',
    showOrbitRing: true,
  };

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
      <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-stone-200/65">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
            <Sparkles className="w-3 h-3 text-amber-600" />
            <span>Additional Menu &amp; Pondokan Live Stall</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark tracking-tight mt-0.5">
            Lengkapi Jamuan dengan Pondokan Favorit
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari pondokan / stall..."
              aria-label="Cari additional menu"
              className="w-full sm:w-52 h-9 pl-9 pr-3.5 rounded-full bg-white/90 ring-1 ring-black/[0.06] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-800 shadow-sm"
            />
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scaleX: 1.05, scaleY: 0.93 }}
            transition={SPRING_BUBBLE}
            onClick={onProceedToBooking}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-brand-dark hover:opacity-95 text-amber-300 text-xs font-extrabold shadow-md shadow-emerald-950/15 cursor-pointer transition-all"
          >
            <span>
              {selectedSummary.count > 0
                ? `Booking (${selectedSummary.count} Dipilih • ${formatRupiah(selectedSummary.total)})`
                : 'Lanjut ke Booking & Jadwal'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto clean-scroll pt-4 pb-2 pr-1">
        {filtered.length === 0 ? (
          <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center surface-card-soft rounded-3xl p-8">
            <UtensilsCrossed className="w-8 h-8 text-stone-300 mb-2" />
            <p className="text-sm font-bold text-stone-700">Additional menu tidak ditemukan</p>
            <p className="text-xs text-stone-500 mt-1">Coba kata kunci lain atau hapus filter pencarian.</p>
          </div>
        ) : (
          <StaggerGrid
            key={query}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filtered.map((stall, idx) => {
              const isSelected = Boolean(selectedStalls[stall.id]?.selected);
              const stallPax = selectedStalls[stall.id]?.pax || Math.max(40, defaultPax);

              return (
                <StaggerItem key={stall.id} index={idx}>
                  <motion.article
                    whileHover={{ y: -6, scale: 1.016 }}
                    whileTap={{ scale: 0.985 }}
                    transition={SPRING_BUBBLE}
                    className={`group rounded-[26px] overflow-hidden transition-all duration-300 flex flex-col justify-between h-full bg-white ${
                      isSelected
                        ? 'ring-2 ring-amber-400 shadow-[0_18px_40px_-14px_rgba(245,158,11,0.3)]'
                        : 'surface-card-soft'
                    }`}
                  >
                    <div>
                      <PlatedDishFrame
                        src={stall.imageUrl}
                        alt={stall.name}
                        plateStyle="roast"
                        frameStyle={displaySettings.frameStyle}
                        plateRim={displaySettings.plateRim}
                        showOrbitRing={displaySettings.showOrbitRing !== false}
                        size="card"
                      >
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 backdrop-blur-md text-brand-dark ring-1 ring-black/[0.05] shadow-sm">
                            Live Stall
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 text-emerald-950 shadow-sm">
                              <Check className="w-3 h-3 stroke-[3]" /> Dipilih
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-3 right-3 z-10">
                          <span className="px-3 py-1 rounded-full bg-brand-dark/95 text-amber-300 text-xs font-black tabular-nums shadow-md backdrop-blur-md">
                            +{formatRupiah(stall.price)}
                            <span className="text-[10px] font-normal text-emerald-200">/pax</span>
                          </span>
                        </div>
                      </PlatedDishFrame>

                      <div className="px-5 pt-3 pb-4 space-y-1.5">
                        <h3 className="font-extrabold text-sm sm:text-base text-brand-dark leading-snug">
                          {stall.name}
                        </h3>
                        <p className="text-xs text-stone-500 leading-relaxed line-clamp-2">
                          {stall.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-4 pt-2 border-t border-stone-100">
                      {isSelected ? (
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 ring-1 ring-amber-300/70 p-1">
                            <button
                              type="button"
                              aria-label={`Kurangi porsi ${stall.name}`}
                              onClick={() => onChangeStallPax(stall.id, Math.max(10, stallPax - 10))}
                              className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-black text-brand-dark tabular-nums">
                              {stallPax} pax
                            </span>
                            <button
                              type="button"
                              aria-label={`Tambah porsi ${stall.name}`}
                              onClick={() => onChangeStallPax(stall.id, stallPax + 10)}
                              className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleStall(stall.id)}
                            className="h-9 px-3.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer transition-colors"
                          >
                            Batalkan
                          </button>
                        </div>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onToggleStall(stall.id)}
                          className="w-full h-9 rounded-full bg-brand-dark hover:opacity-95 text-amber-300 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambahkan ke Pesanan</span>
                        </motion.button>
                      )}
                    </div>
                  </motion.article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
