import React from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatTanggalIndo } from '../../utils/format.js';

export function CapacityCalendar({ selectedDate, onSelectDate, onErrorMessage, compact = false }) {
  const { calendarDates, config } = useApp();
  const dailyMaxPax = config.business?.dailyMaxPax || 600;

  if (compact) {
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-[11px] uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Ketersediaan Dapur 14 Hari (Max {dailyMaxPax} pax/hari)</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold">
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Tersedia
            </span>
            <span className="inline-flex items-center gap-1 text-amber-800">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Terbatas
            </span>
            <span className="inline-flex items-center gap-1 text-rose-800">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Penuh
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {calendarDates.map((d) => {
            const isSelected = d.dateStr === selectedDate;
            const isFull = d.status === 'Penuh';
            const isLimited = d.status === 'Slot Terbatas';
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => {
                  onSelectDate(d.dateStr);
                  onErrorMessage?.(
                    isFull
                      ? `Tanggal ${formatTanggalIndo(d.dateStr)} sudah Fully Booked. Silakan pilih tanggal lain.`
                      : ''
                  );
                }}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isFull
                    ? 'bg-rose-50 border-rose-200 text-rose-900 opacity-80'
                    : isSelected
                      ? 'bg-brand-dark border-amber-400 text-white shadow-md'
                      : isLimited
                        ? 'bg-amber-50/70 border-amber-200 hover:border-amber-500 text-stone-800'
                        : 'bg-[#FAF8F5] border-stone-200 hover:border-emerald-700 text-stone-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-amber-300' : 'text-stone-500'}`}>
                    {d.dayName}
                  </span>
                  {isSelected && !isFull && <CheckCircle2 className="w-3 h-3 text-amber-400" />}
                </div>
                <div className="mt-0.5 leading-none">
                  <span className="text-sm font-black tabular-nums">{d.dayNum}</span>{' '}
                  <span className="text-[10px] font-semibold">{d.monthShort}</span>
                </div>
                <span
                  className={`mt-1 inline-block text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                    isFull
                      ? 'bg-rose-200 text-rose-900'
                      : isSelected
                        ? 'bg-amber-400 text-emerald-950'
                        : isLimited
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {isFull ? 'Penuh' : isLimited ? 'Terbatas' : 'Ready'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <section id="capacity-calendar-section" className="sc-container sc-section">
      <div className="bg-white rounded-[var(--sc-radius)] border border-stone-200/90 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wider">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Kalender Kapasitas Dapur Real-Time (Max {dailyMaxPax} pax/hari)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark mt-1">
              Cek Ketersediaan Tanggal Acara (14 Hari ke Depan)
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {calendarDates.map((d) => {
            const isSelected = d.dateStr === selectedDate;
            const isFull = d.status === 'Penuh';
            const isLimited = d.status === 'Slot Terbatas';
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => {
                  onSelectDate(d.dateStr);
                  onErrorMessage?.(
                    isFull
                      ? `Tanggal ${formatTanggalIndo(d.dateStr)} sudah Fully Booked. Silakan pilih tanggal lain.`
                      : ''
                  );
                }}
                className={`w-full p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                  isFull
                    ? 'bg-rose-50/80 border-rose-200 text-rose-900 opacity-85 hover:opacity-100'
                    : isSelected
                      ? 'bg-brand-dark border-amber-400 text-white shadow-lg scale-[1.02]'
                      : isLimited
                        ? 'bg-amber-50/70 border-amber-200 hover:border-amber-500 text-stone-800'
                        : 'bg-[#FAF8F5] border-stone-200 hover:border-emerald-700 text-stone-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isSelected ? 'text-amber-300' : 'text-stone-500'}`}>
                    {d.dayName}
                  </span>
                  {isSelected && !isFull && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                </div>
                <div className="my-1.5">
                  <span className="text-lg font-black">{d.dayNum}</span>{' '}
                  <span className="text-xs font-semibold">{d.monthShort}</span>
                </div>
                <span
                  className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-md w-fit ${
                    isFull
                      ? 'bg-rose-200 text-rose-900'
                      : isSelected
                        ? 'bg-amber-400 text-emerald-950'
                        : isLimited
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {isFull ? 'Fully Booked' : d.status}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
