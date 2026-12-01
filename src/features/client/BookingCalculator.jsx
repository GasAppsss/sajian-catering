import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  User,
  UserCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { copyTextSafe, formatRupiah, formatTanggalIndo, getDateOffset } from '../../utils/format.js';
import { calculateOrderPricing } from '../../utils/pricing.js';
import { Modal } from '../../components/ui/Modal.jsx';
import { EASE_SILK, SPRING_SNAPPY } from '../../components/ui/MotionPrimitives.jsx';
import { PlatedDishFrame } from '../../components/ui/PlatedDishFrame.jsx';
import { AnimatedCounter, MagneticButton } from '../../components/ui/Reveal.jsx';
import { CapacityCalendar } from './CapacityCalendar.jsx';

export function BookingCalculator({
  selectedPkgId,
  onChangePkgId,
  pax,
  onChangePax,
  eventDate,
  onChangeEventDate,
  selectedStalls,
  onToggleStall,
  onChangeStallPax,
  formError,
  onChangeFormError,
  onOrderCreated,
  onOpenClientPortal,
  onOpenAdditionalTab,
}) {
  const { packages, stalls, calendarDates, config, createOrder, backendStatus } = useApp();
  const activePackages = useMemo(() => packages.filter((p) => p.isActive !== false), [packages]);
  const activeStalls = useMemo(() => stalls.filter((s) => s.isActive !== false), [stalls]);
  const activePkg = useMemo(
    () => activePackages.find((p) => p.id === selectedPkgId) || activePackages[0],
    [activePackages, selectedPkgId]
  );

  const [step, setStep] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [eventTime, setEventTime] = useState('11:30');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copiedWa, setCopiedWa] = useState(false);

  const selectedDateInfo = useMemo(
    () => calendarDates.find((d) => d.dateStr === eventDate),
    [calendarDates, eventDate]
  );
  const isDateFullyBooked = selectedDateInfo?.status === 'Penuh';
  const dpPercent = config.business?.dpPercent || 50;

  const pricingSummary = useMemo(
    () =>
      calculateOrderPricing({
        pkg: activePkg,
        pax,
        stallsList: activeStalls,
        selectedStalls,
        dpPercent,
      }),
    [activePkg, activeStalls, dpPercent, pax, selectedStalls]
  );

  const selectedStallCount = pricingSummary.stallDetails.length;
  const minLead = config.business?.minLeadDays ?? 1;

  const generateWhatsAppText = (o) => {
    if (!o) return '';
    const stallLines =
      o.stalls?.length > 0
        ? o.stalls.map((s) => `- ${s.name} (${s.pax} pax): ${formatRupiah(s.price * s.pax)}`).join('\n')
        : '- Tidak ada tambahan pondokan';
    return `Halo Admin *${config.brand?.name || 'Sajian Catering'}*, saya ingin konfirmasi pesanan berikut:\n\n*Kode Pesanan:* ${o.id}\n*Nama:* ${o.customerName}\n*Tanggal Acara:* ${formatTanggalIndo(o.eventDate)} (${o.eventTime} WIB)\n*Alamat:* ${o.address}\n\n*Paket Utama:* ${o.packageName} (${o.pax} pax)\n*Pondokan (Stall):*\n${stallLines}\n\n*Total Estimasi:* ${formatRupiah(o.totalAmount)}\n*Nominal DP (${dpPercent}%):* ${formatRupiah(o.dpAmount)}\n\nMohon konfirmasi transfer ke ${config.business?.bankName} (${config.business?.bankAccountNumber}). Terima kasih!`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    onChangeFormError('');
    if (!activePkg) {
      setStep(1);
      return onChangeFormError('Silakan pilih paket catering terlebih dahulu.');
    }
    if (Number(pax) < activePkg.minOrder) {
      setStep(1);
      return onChangeFormError(`Jumlah minimal pemesanan untuk ${activePkg.name} adalah ${activePkg.minOrder} pax.`);
    }
    const earliestDate = getDateOffset(minLead);
    if (!eventDate || eventDate < earliestDate) {
      setStep(1);
      return onChangeFormError(
        `Tanggal acara minimal H-${minLead} dari hari ini (${formatTanggalIndo(earliestDate, false)}).`
      );
    }
    if (isDateFullyBooked) {
      setStep(1);
      return onChangeFormError(`Maaf, tanggal ${formatTanggalIndo(eventDate)} sudah Penuh.`);
    }
    if (!customerName.trim() || !whatsapp.trim() || !address.trim()) {
      setStep(3);
      return onChangeFormError('Mohon lengkapi Nama Pemesan, Nomor WhatsApp, dan Alamat Acara.');
    }
    const waDigits = whatsapp.replace(/\D/g, '');
    if (waDigits.length < 9) {
      setStep(3);
      return onChangeFormError('Masukkan nomor WhatsApp aktif minimal 9 digit angka.');
    }

    setSubmitting(true);
    try {
      const stallsPayload = pricingSummary.stallDetails.map(({ id, pax: sp }) => ({ id, pax: sp }));
      const created = await createOrder({
        packageId: activePkg.id,
        pax: Number(pax),
        stalls: stallsPayload,
        customerName: customerName.trim(),
        whatsapp: whatsapp.trim(),
        eventDate,
        eventTime,
        address: address.trim(),
        notes: notes.trim() || 'Tidak ada catatan tambahan.',
      });
      setConfirmedOrder(created);
      setCopiedWa(false);
      onOrderCreated?.(created);
      setCustomerName('');
      setWhatsapp('');
      setAddress('');
      setNotes('');
    } catch (err) {
      onChangeFormError(err.message || 'Gagal memproses pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 1, label: '1. Paket & Jadwal', icon: Calendar },
    { id: 2, label: `2. Additional (${selectedStallCount})`, icon: Sparkles },
    { id: 3, label: '3. Data Pemesan', icon: User },
  ];

  const displaySettings = config?.displaySettings || {
    frameStyle: 'plate-round',
    plateRim: 'porcelain-gold',
    showOrbitRing: true,
  };

  return (
    <section
      id="booking-calculator-section"
      className="sc-container h-full flex flex-col py-4 sm:py-5 min-h-0"
    >
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-stone-200/65">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800">
            Simulasi Transparan &amp; Pemesanan
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark tracking-tight mt-0.5">
            Kalkulator Estimasi Biaya &amp; Formulir Booking
          </h2>
        </div>

        <div className="flex items-center gap-1 bg-stone-100/85 p-1 rounded-full ring-1 ring-black/[0.04] overflow-x-auto no-scrollbar">
          {steps.map(({ id, label, icon: Icon }) => {
            const isActive = step === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setStep(id)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive ? 'text-amber-300' : 'text-stone-600 hover:text-brand-dark'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="booking-step-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-brand-dark shadow-sm"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-stretch"
      >
        {/* Left Workspace Pane */}
        <div className="lg:col-span-7 flex flex-col min-h-0 surface-card-soft rounded-[26px] overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto clean-scroll p-4 sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.24, ease: EASE_SILK }}
              >
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FBF9F5] ring-1 ring-black/[0.04]">
                      <PlatedDishFrame
                        src={activePkg?.imageUrl}
                        alt={activePkg?.name || 'Paket'}
                        plateStyle={activePkg?.plateStyle}
                        frameStyle={displaySettings.frameStyle}
                        plateRim={displaySettings.plateRim}
                        size="thumb"
                        className="w-16 h-16"
                      />
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                            Paket Catering Utama
                          </label>
                          <select
                            value={activePkg?.id || ''}
                            onChange={(e) => {
                              const target = activePackages.find((p) => p.id === e.target.value);
                              onChangePkgId(e.target.value);
                              if (target && pax < target.minOrder) onChangePax(target.minOrder);
                            }}
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-brand-dark focus:outline-none focus:ring-2 focus:ring-emerald-800"
                          >
                            {activePackages.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} — {formatRupiah(p.price)}/pax (Min. {p.minOrder})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                            Porsi (Pax)
                          </label>
                          <input
                            type="number"
                            min={activePkg?.minOrder || 1}
                            value={pax}
                            onChange={(e) => onChangePax(Number(e.target.value))}
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-brand-dark focus:outline-none focus:ring-2 focus:ring-emerald-800"
                          />
                        </div>
                      </div>
                    </div>

                    <CapacityCalendar
                      compact
                      selectedDate={eventDate}
                      onSelectDate={onChangeEventDate}
                      onErrorMessage={onChangeFormError}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Tanggal Acara *
                        </label>
                        <input
                          type="date"
                          min={getDateOffset(minLead)}
                          value={eventDate}
                          onChange={(e) => {
                            onChangeEventDate(e.target.value);
                            onChangeFormError('');
                          }}
                          className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 ${
                            isDateFullyBooked
                              ? 'border-rose-500 bg-rose-50 text-rose-900 focus:ring-rose-500'
                              : 'border-stone-200 bg-white text-brand-dark focus:ring-emerald-800'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Jam Hidangan Siap *
                        </label>
                        <input
                          type="time"
                          value={eventTime}
                          onChange={(e) => setEventTime(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-extrabold text-sm text-brand-dark">Tambahan Pondokan / Live Stall (Opsional)</h3>
                        <p className="text-[11px] text-stone-500">Centang menu tambahan &amp; atur jumlah porsi.</p>
                      </div>
                      {onOpenAdditionalTab && (
                        <button
                          type="button"
                          onClick={onOpenAdditionalTab}
                          className="text-xs font-bold text-emerald-800 hover:text-amber-700 cursor-pointer"
                        >
                          Buka Galeri Foto →
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {activeStalls.map((stall) => {
                        const isChecked = Boolean(selectedStalls[stall.id]?.selected);
                        const stallPax = selectedStalls[stall.id]?.pax || Math.max(40, pax);
                        return (
                          <div
                            key={stall.id}
                            className={`p-3 rounded-2xl transition-all ${
                              isChecked
                                ? 'bg-amber-50/75 ring-1 ring-amber-400 shadow-sm'
                                : 'bg-[#FBF9F5] ring-1 ring-black/[0.04] hover:ring-amber-300/60'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => onToggleStall(stall.id)}
                                  className="w-4 h-4 rounded accent-emerald-900 shrink-0"
                                />
                                <PlatedDishFrame
                                  src={stall.imageUrl}
                                  alt={stall.name}
                                  frameStyle={displaySettings.frameStyle}
                                  plateRim={displaySettings.plateRim}
                                  size="thumb"
                                  className="w-12 h-12"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-bold text-xs sm:text-sm text-brand-dark truncate">{stall.name}</span>
                                    <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-full tabular-nums">
                                      +{formatRupiah(stall.price)}/pax
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">{stall.description}</p>
                                </div>
                              </label>
                              {isChecked && (
                                <div className="flex items-center gap-1.5 pl-7 sm:pl-0 shrink-0">
                                  <span className="text-[11px] font-bold text-stone-600">Porsi:</span>
                                  <input
                                    type="number"
                                    min={10}
                                    value={stallPax}
                                    onChange={(e) => onChangeStallPax(stall.id, e.target.value)}
                                    className="w-18 rounded-full border border-amber-400 bg-white px-2.5 py-1 text-xs font-extrabold text-brand-dark text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
                                  />
                                  <span className="text-[11px] text-stone-500">pax</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="font-extrabold text-sm text-brand-dark">Informasi Pemesan &amp; Lokasi Acara</h3>
                      <p className="text-[11px] text-stone-500">Digunakan untuk pembuatan Invoice resmi dan instruksi dapur.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Nama Lengkap Pemesan *
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: Ibu Siti Rahmawati"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 bg-[#FBF9F5] focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Nomor WhatsApp Aktif *
                        </label>
                        <input
                          type="tel"
                          placeholder="Contoh: 0812-3456-7890"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 bg-[#FBF9F5] focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 transition-colors"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Alamat Lengkap Lokasi Acara *
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Nama gedung/jalan, nomor rumah, kecamatan, dan patokan..."
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 bg-[#FBF9F5] focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 transition-colors"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Catatan Alergi, Diet &amp; Dekorasi (Opsional)
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: 5 tamu alergi udang, sambal dipisah, nuansa meja hijau-emas..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 bg-[#FBF9F5] focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="shrink-0 px-4 py-3 bg-[#FBF9F5] border-t border-stone-200/70 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white ring-1 ring-black/[0.06] text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <span className="text-[11px] font-bold text-stone-400">Langkah {step} dari 3</span>
            {step < 3 ? (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-dark text-amber-300 text-xs font-extrabold hover:opacity-95 cursor-pointer"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            ) : (
              <span className="text-[11px] font-extrabold text-emerald-800">Siap Kunci Jadwal →</span>
            )}
          </div>
        </div>

        {/* Right Always-Visible Summary Pane */}
        <div className="lg:col-span-5 flex flex-col min-h-0">
          <div className="bg-brand-dark text-white rounded-2xl p-5 shadow-2xl border border-white/10 flex flex-col justify-between h-full gap-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">Live Summary</span>
                  <h3 className="text-lg font-extrabold text-white">Ringkasan Estimasi Biaya</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-amber-400/40 flex items-center justify-center text-amber-400">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-bold text-white text-sm">{activePkg?.name}</p>
                    <p className="text-xs text-emerald-200">
                      {pax} pax × {formatRupiah(activePkg?.price || 0)}
                    </p>
                  </div>
                  <span className="font-extrabold text-white tabular-nums">{formatRupiah(pricingSummary.mainSubtotal)}</span>
                </div>

                {pricingSummary.stallDetails.length > 0 && (
                  <div className="pt-2 border-t border-white/15 space-y-1 max-h-28 overflow-y-auto pr-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Additional Menu:</p>
                    {pricingSummary.stallDetails.map((st) => (
                      <div key={st.id} className="flex justify-between text-xs text-emerald-100">
                        <span className="truncate pr-2">
                          {st.name} ({st.pax} pax)
                        </span>
                        <span className="font-bold tabular-nums shrink-0">{formatRupiah(st.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2.5 border-t border-white/15 flex justify-between text-xs text-emerald-200">
                  <span>Jadwal Acara:</span>
                  <span className="font-bold text-amber-300">
                    {formatTanggalIndo(eventDate, false)} • {eventTime} WIB
                  </span>
                </div>
              </div>

              <div className="bg-black/25 rounded-2xl p-3.5 border border-white/10 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-emerald-200">Total Estimasi</span>
                  <span className="text-lg font-black text-white tabular-nums">{formatRupiah(pricingSummary.grandTotal)}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 border-t border-white/10">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-amber-400 block">
                      Uang Muka / DP ({dpPercent}%)
                    </span>
                    <span className="text-[10px] text-emerald-200">Mengunci jadwal &amp; bahan baku</span>
                  </div>
                  <span className="text-base font-black text-amber-400 tabular-nums">{formatRupiah(pricingSummary.dpAmount)}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-emerald-200">
                  <span>Pelunasan (H-1 Acara)</span>
                  <span className="tabular-nums">{formatRupiah(pricingSummary.remainingAmount)}</span>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-500 text-rose-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
            </div>

            <MagneticButton
              type="submit"
              disabled={isDateFullyBooked || submitting}
              className={`w-full py-3 px-5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg ${
                isDateFullyBooked
                  ? 'bg-stone-600 text-stone-300 cursor-not-allowed'
                  : 'bg-brand-accent text-brand-dark shimmer-btn'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{submitting ? 'Memproses Jadwal...' : 'Kunci Jadwal & Buat Pesanan'}</span>
            </MagneticButton>
          </div>
        </div>
      </form>

      <Modal isOpen={Boolean(confirmedOrder)} onClose={() => setConfirmedOrder(null)} maxWidth="max-w-lg">
        {confirmedOrder && (
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-stone-200">
            <div className="bg-brand-dark p-6 text-white text-center relative">
              <button
                type="button"
                aria-label="Tutup konfirmasi"
                onClick={() => setConfirmedOrder(null)}
                className="absolute top-4 right-4 text-emerald-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-14 h-14 rounded-full bg-brand-accent text-brand-dark flex items-center justify-center mx-auto mb-3 shadow-lg">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h3 className="text-xl font-extrabold">Pesanan Berhasil Terjadwal!</h3>
              <p className="text-xs text-emerald-200 mt-1">
                {backendStatus === 'connected'
                  ? 'Pesanan tersimpan real-time di server cloud Sajian Catering. Silakan lanjutkan konfirmasi WhatsApp.'
                  : 'Kode booking berhasil dibuat. Klik tombol Konfirmasi WhatsApp di bawah untuk mengirim rincian ke Admin.'}
              </p>
              <div className="mt-3 inline-block px-3.5 py-1 rounded-full bg-white/10 border border-amber-400/50 text-amber-300 text-xs font-mono font-bold">
                Kode Booking: {confirmedOrder.id}
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Pemesan:</span>
                  <span className="font-semibold text-stone-900">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Jadwal:</span>
                  <span className="font-semibold text-stone-800">
                    {formatTanggalIndo(confirmedOrder.eventDate, false)} ({confirmedOrder.eventTime})
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200">
                  <span className="font-bold text-brand-dark">Tagihan DP ({dpPercent}%):</span>
                  <span className="font-extrabold text-amber-700">
                    <AnimatedCounter value={confirmedOrder.dpAmount} />
                  </span>
                </div>
              </div>

              {config.featureFlags?.enableWhatsAppCheckout !== false && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      copyTextSafe(generateWhatsAppText(confirmedOrder));
                      setCopiedWa(true);
                      setTimeout(() => setCopiedWa(false), 3000);
                    }}
                    className="py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedWa ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedWa ? 'Teks Tersalin!' : 'Salin Format WA'}</span>
                  </button>
                  <a
                    href={`https://wa.me/${config.business?.whatsappNumber}?text=${encodeURIComponent(
                      generateWhatsAppText(confirmedOrder)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Konfirmasi WhatsApp</span>
                  </a>
                </div>
              )}

              <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const ord = confirmedOrder;
                    setConfirmedOrder(null);
                    onOpenClientPortal?.(ord);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Pantau di Portal Klien</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="py-2.5 px-4 rounded-xl text-stone-500 hover:text-stone-800 font-semibold text-xs cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
