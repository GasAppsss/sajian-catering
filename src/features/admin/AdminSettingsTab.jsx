import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CalendarOff,
  ChefHat,
  Edit3,
  HelpCircle,
  Palette,
  Plus,
  Save,
  Sliders,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { resolveMediaUrl } from '../../utils/media.js';
import { ImageUploaderField } from '../../components/ui/ImageUploaderField.jsx';
import { EASE_SILK, SPRING_SNAPPY } from '../../components/ui/MotionPrimitives.jsx';
import { PlatedDishFrame } from '../../components/ui/PlatedDishFrame.jsx';

const EMPTY_CHEF = {
  id: '',
  name: '',
  title: '',
  specialty: '',
  quote: '',
  photoUrl: '',
};

const FRAME_OPTIONS = [
  { id: 'plate-round', label: 'Piring Porselen Bundar', desc: 'Porsian bundar modern berputar halus di atas piring' },
  { id: 'organic-arch', label: 'Editorial Arch', desc: 'Bingkai kubah melengkung ala majalah fine-dining' },
  { id: 'editorial-card', label: 'Kartu Kaca Modern', desc: 'Bingkai editorial 4:3 lembut tanpa tepi kaku' },
];

const RIM_OPTIONS = [
  { id: 'porcelain-gold', label: 'Porselen & Emas', dot: 'bg-amber-400' },
  { id: 'porcelain-pure', label: 'Porselen Minimalis', dot: 'bg-stone-200' },
  { id: 'emerald-gold', label: 'Zamrud Mewah', dot: 'bg-emerald-900' },
];

export function AdminSettingsTab() {
  const { config, packages, saveBusinessSettings, savePackage } = useApp();
  const [section, setSection] = useState('identity');

  const [brand, setBrand] = useState({ ...config.brand });
  const [business, setBusiness] = useState({ ...config.business });
  const [displaySettings, setDisplaySettings] = useState({
    frameStyle: config.displaySettings?.frameStyle || 'plate-round',
    plateRim: config.displaySettings?.plateRim || 'porcelain-gold',
    showOrbitRing: config.displaySettings?.showOrbitRing !== false,
  });
  const [chefs, setChefs] = useState([...(config.chefs || [])]);
  const [editingChef, setEditingChef] = useState(null);
  const [companyProfile, setCompanyProfile] = useState({
    headline: config.companyProfile?.headline || '',
    summary: config.companyProfile?.summary || '',
    metrics: [...(config.companyProfile?.metrics || [])],
    certificationsText: (config.companyProfile?.certifications || []).join('\n'),
  });
  const [testimonials, setTestimonials] = useState([...(config.testimonials || [])]);
  const [faq, setFaq] = useState([...(config.faq || [])]);
  const [termsText, setTermsText] = useState((config.terms || []).join('\n'));
  const [blockDateInput, setBlockDateInput] = useState('');
  const [saving, setSaving] = useState(false);

  const previewDishImg = packages[0]?.imageUrl || 'images/menu/royal-buffet.jpg';

  const handleAddBlockedDate = () => {
    if (!blockDateInput || business.blockedDates?.includes(blockDateInput)) return;
    setBusiness((p) => ({
      ...p,
      blockedDates: [...(p.blockedDates || []), blockDateInput].sort(),
    }));
    setBlockDateInput('');
  };

  const handleRemoveBlockedDate = (dateStr) => {
    setBusiness((p) => ({
      ...p,
      blockedDates: (p.blockedDates || []).filter((d) => d !== dateStr),
    }));
  };

  const handleSaveChefDraft = async () => {
    if (!editingChef?.name?.trim() || !editingChef?.title?.trim()) return;
    const prevName = editingChef._originalName || '';
    const cleanChef = {
      id: editingChef.id || `chef-${Date.now()}`,
      name: editingChef.name.trim(),
      title: editingChef.title.trim(),
      specialty: (editingChef.specialty || '').trim(),
      quote: (editingChef.quote || '').trim(),
      photoUrl: (editingChef.photoUrl || '').trim(),
    };

    const nextChefs = editingChef.id
      ? chefs.map((c) => (c.id === cleanChef.id ? cleanChef : c))
      : [...chefs, cleanChef];
    setChefs(nextChefs);
    setEditingChef(null);

    // Sync renamed/updated chef onto packages currently assigned to that chef
    if (prevName) {
      const affected = packages.filter(
        (p) => String(p.chefName || '').trim().toLowerCase() === prevName.trim().toLowerCase()
      );
      for (const pkg of affected) {
        await savePackage({
          ...pkg,
          chefName: cleanChef.name,
          chefTitle: cleanChef.title,
        });
      }
    }
  };

  const handleAddTestimonial = () => {
    setTestimonials((prev) => [
      ...prev,
      {
        id: `testi-${Date.now()}`,
        clientName: 'Nama Klien Baru',
        organization: 'Perusahaan / Acara',
        eventType: 'Prasmanan (100 Pax)',
        quote: 'Pelayanan tepat waktu, sajian hangat, dan rasa memuaskan seluruh tamu.',
        rating: '5.0',
      },
    ]);
  };

  const handleAddFaq = () => {
    setFaq((prev) => [
      ...prev,
      { id: `faq-${Date.now()}`, question: 'Pertanyaan baru...', answer: 'Jawaban lengkap...' },
    ]);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBusinessSettings({
        brand,
        displaySettings,
        chefs,
        business: {
          ...business,
          dpPercent: Number(business.dpPercent),
          dailyMaxPax: Number(business.dailyMaxPax),
          minLeadDays: Number(business.minLeadDays),
        },
        companyProfile: {
          headline: companyProfile.headline.trim(),
          summary: companyProfile.summary.trim(),
          metrics: companyProfile.metrics,
          certifications: companyProfile.certificationsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        testimonials,
        faq,
        terms: termsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  };

  const SETTINGS_TABS = [
    { id: 'identity', label: 'Identitas & Frame Menu', icon: Palette },
    { id: 'chefs', label: `Tim Chef (${chefs.length})`, icon: ChefHat },
    { id: 'operations', label: 'Operasional & Promo', icon: Sliders },
    { id: 'profile', label: 'Profil & Testimoni', icon: Award },
    { id: 'faq', label: `FAQ (${faq.length})`, icon: HelpCircle },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-lg text-brand-dark">Pengaturan Lengkap Website &amp; Operasional</h3>
          <p className="text-xs text-stone-500">
            Atur gaya frame piring menu, profil Tim Chef, brand, operasional, profil perusahaan, testimoni, hingga FAQ.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark text-amber-300 font-extrabold text-xs shadow-lg cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}</span>
        </button>
      </div>

      {/* Sub-Tab Pill Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar bg-stone-100 p-1 rounded-full ring-1 ring-black/[0.04]">
        {SETTINGS_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                isActive ? 'text-amber-300' : 'text-stone-600 hover:text-brand-dark'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="admin-settings-subtab"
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

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={section}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: EASE_SILK }}
        >
          {/* =========================================
              1. IDENTITAS, FRAME MENU & KONTAK
          ========================================= */}
          {section === 'identity' && (
            <div className="space-y-6">
              {/* Frame Menu & Plate Rim Customizer */}
              <div className="rounded-3xl border border-amber-300/60 bg-[#FBF9F5] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3 h-3" /> Kustomisasi Visual Modern
                    </span>
                    <h4 className="font-extrabold text-base text-brand-dark mt-1">
                      Pengaturan Frame Menu &amp; Porsian Piring
                    </h4>
                    <p className="text-xs text-stone-500">
                      Pilih tampilan bingkai hidangan untuk Beranda, Katalog Menu, Additional Menu, dan Detail Paket.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {FRAME_OPTIONS.map((opt) => {
                      const active = displaySettings.frameStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDisplaySettings((d) => ({ ...d, frameStyle: opt.id }))}
                          className={`p-3 rounded-2xl text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-brand-dark text-white shadow-md ring-2 ring-amber-400'
                              : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-amber-400'
                          }`}
                        >
                          <p className={`text-xs font-extrabold ${active ? 'text-amber-300' : 'text-brand-dark'}`}>
                            {opt.label}
                          </p>
                          <p className={`text-[10px] mt-1 leading-snug ${active ? 'text-emerald-100/85' : 'text-stone-500'}`}>
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase text-stone-500">Rim Piring:</span>
                      {RIM_OPTIONS.map((rim) => {
                        const active = displaySettings.plateRim === rim.id;
                        return (
                          <button
                            key={rim.id}
                            type="button"
                            onClick={() => setDisplaySettings((d) => ({ ...d, plateRim: rim.id }))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-brand-dark text-amber-300 shadow-sm'
                                : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-amber-400'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${rim.dot} ring-1 ring-black/10`} />
                            <span>{rim.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={displaySettings.showOrbitRing}
                        onChange={(e) => setDisplaySettings((d) => ({ ...d, showOrbitRing: e.target.checked }))}
                        className="w-4 h-4 rounded accent-emerald-900"
                      />
                      <span>Cincin Orbit Halus</span>
                    </label>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.04]">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 mb-3">
                    Live Preview Frame Menu
                  </p>
                  <PlatedDishFrame
                    src={previewDishImg}
                    alt="Live Preview Frame Menu"
                    frameStyle={displaySettings.frameStyle}
                    plateRim={displaySettings.plateRim}
                    showOrbitRing={displaySettings.showOrbitRing}
                    size="drawer"
                    className="w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-4">
                  <h4 className="font-extrabold text-sm text-brand-dark">Identitas Brand &amp; Header</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600 mb-1">Nama Lengkap Brand</label>
                      <input
                        type="text"
                        value={brand.name || ''}
                        onChange={(e) => setBrand((p) => ({ ...p, name: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Nama Utama (Tebal)</label>
                      <input
                        type="text"
                        value={brand.shortName || ''}
                        onChange={(e) => setBrand((p) => ({ ...p, shortName: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Sub-Nama (Aksen)</label>
                      <input
                        type="text"
                        value={brand.subName || ''}
                        onChange={(e) => setBrand((p) => ({ ...p, subName: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Badge Showcase</label>
                      <input
                        type="text"
                        value={brand.badgeText || ''}
                        onChange={(e) => setBrand((p) => ({ ...p, badgeText: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Tagline Singkat</label>
                      <input
                        type="text"
                        value={brand.tagline || ''}
                        onChange={(e) => setBrand((p) => ({ ...p, tagline: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-4">
                  <h4 className="font-extrabold text-sm text-brand-dark">Kontak, Dapur &amp; Rekening Resmi</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Nomor WhatsApp (628...)</label>
                      <input
                        type="text"
                        value={business.whatsappNumber}
                        onChange={(e) => setBusiness((p) => ({ ...p, whatsappNumber: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Telepon Tampil</label>
                      <input
                        type="text"
                        value={business.phoneDisplay}
                        onChange={(e) => setBusiness((p) => ({ ...p, phoneDisplay: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Email Bisnis</label>
                      <input
                        type="email"
                        value={business.email}
                        onChange={(e) => setBusiness((p) => ({ ...p, email: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Instagram</label>
                      <input
                        type="text"
                        value={business.instagram}
                        onChange={(e) => setBusiness((p) => ({ ...p, instagram: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600 mb-1">Alamat Dapur Pusat</label>
                      <input
                        type="text"
                        value={business.address}
                        onChange={(e) => setBusiness((p) => ({ ...p, address: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Area Layanan</label>
                      <input
                        type="text"
                        value={business.serviceArea}
                        onChange={(e) => setBusiness((p) => ({ ...p, serviceArea: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Jam Operasional</label>
                      <input
                        type="text"
                        value={business.operatingHours}
                        onChange={(e) => setBusiness((p) => ({ ...p, operatingHours: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Bank &amp; No. Rekening DP</label>
                      <input
                        type="text"
                        value={business.bankName}
                        onChange={(e) => setBusiness((p) => ({ ...p, bankName: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 mb-1.5"
                      />
                      <input
                        type="text"
                        value={business.bankAccountNumber}
                        onChange={(e) => setBusiness((p) => ({ ...p, bankAccountNumber: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Atas Nama Rekening</label>
                      <input
                        type="text"
                        value={business.bankAccountHolder}
                        onChange={(e) => setBusiness((p) => ({ ...p, bankAccountHolder: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================
              2. MANAJEMEN TIM CHEF
          ========================================= */}
          {section === 'chefs' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-extrabold text-sm text-brand-dark">Direktori Tim Chef &amp; Kurator Kuliner</h4>
                  <p className="text-xs text-stone-500">
                    Tambah, edit nama/jabatan/kutipan, atau unggah foto Chef. Perubahan nama Chef otomatis tersinkron ke paket terkait.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingChef({ ...EMPTY_CHEF })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-brand-dark font-extrabold text-xs shadow-sm cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Chef Baru</span>
                </button>
              </div>

              {editingChef && (
                <div className="rounded-3xl border border-amber-300 bg-[#FBF9F5] p-5 space-y-4">
                  <h5 className="font-extrabold text-sm text-brand-dark">
                    {editingChef.id ? `Edit Profil: ${editingChef.name}` : 'Tambah Profil Chef Baru'}
                  </h5>

                  <ImageUploaderField
                    label="Foto Avatar Chef (Opsional)"
                    value={editingChef.photoUrl}
                    onChange={(nextUrl) => setEditingChef((c) => ({ ...c, photoUrl: nextUrl }))}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Nama Lengkap Chef *</label>
                      <input
                        type="text"
                        aria-label="Nama Lengkap Chef"
                        placeholder="Contoh: Chef Budi Hartono"
                        value={editingChef.name}
                        onChange={(e) => setEditingChef((c) => ({ ...c, name: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Jabatan / Gelar *</label>
                      <input
                        type="text"
                        aria-label="Jabatan Chef"
                        placeholder="Contoh: Executive Chef Nusantara"
                        value={editingChef.title}
                        onChange={(e) => setEditingChef((c) => ({ ...c, title: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600 mb-1">Spesialisasi Hidangan</label>
                      <input
                        type="text"
                        placeholder="Contoh: Prasmanan Keraton, Tumpeng & Live Grill"
                        value={editingChef.specialty}
                        onChange={(e) => setEditingChef((c) => ({ ...c, specialty: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-600 mb-1">Kutipan / Filosofi Masakan</label>
                      <textarea
                        rows={2}
                        placeholder="Kutipan Chef yang tampil di kartu Showcase..."
                        value={editingChef.quote}
                        onChange={(e) => setEditingChef((c) => ({ ...c, quote: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingChef(null)}
                      className="px-4 py-2 rounded-full border border-stone-300 text-xs font-bold text-stone-600 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveChefDraft}
                      className="px-5 py-2 rounded-full bg-brand-dark text-amber-300 text-xs font-extrabold cursor-pointer"
                    >
                      Terapkan ke Daftar Chef
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {chefs.map((chef) => {
                  const avatarSrc = resolveMediaUrl(chef.photoUrl);
                  return (
                    <div
                      key={chef.id}
                      className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start gap-3.5">
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={chef.name}
                            className="w-14 h-14 rounded-full object-cover ring-2 ring-amber-400/50 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-dark to-emerald-700 text-amber-300 font-black text-sm flex items-center justify-center ring-2 ring-amber-400/40 shrink-0">
                            {chef.name.replace(/^Chef\s+/i, '').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h5 className="font-extrabold text-sm text-brand-dark">{chef.name}</h5>
                          <p className="text-xs font-semibold text-amber-700">{chef.title}</p>
                          {chef.specialty && (
                            <p className="text-[11px] text-emerald-800 font-medium mt-0.5">{chef.specialty}</p>
                          )}
                          {chef.quote && (
                            <p className="text-[11px] text-stone-500 mt-1.5 line-clamp-2 italic">&ldquo;{chef.quote}&rdquo;</p>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => setEditingChef({ ...chef, _originalName: chef.name })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-300 text-[11px] font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" /> Edit Chef
                        </button>
                        <button
                          type="button"
                          onClick={() => setChefs((prev) => prev.filter((c) => c.id !== chef.id))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-rose-200 text-[11px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-amber-800 font-semibold">
                * Klik tombol <strong>Simpan Semua Pengaturan</strong> di kanan atas agar perubahan Tim Chef tersimpan permanen.
              </p>
            </div>
          )}

          {/* =========================================
              3. OPERASIONAL, KUOTA & PROMO
          ========================================= */}
          {section === 'operations' && (
            <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-4">
              <h4 className="font-extrabold text-sm text-brand-dark">Aturan Kapasitas Dapur, DP, Promo &amp; Syarat Ketentuan</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Persentase DP (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={business.dpPercent}
                    onChange={(e) => setBusiness((p) => ({ ...p, dpPercent: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Kapasitas Max/Hari (pax)</label>
                  <input
                    type="number"
                    min={50}
                    max={10000}
                    value={business.dailyMaxPax}
                    onChange={(e) => setBusiness((p) => ({ ...p, dailyMaxPax: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Min. H-Booking (hari)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={business.minLeadDays}
                    onChange={(e) => setBusiness((p) => ({ ...p, minLeadDays: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-bold text-stone-600 mb-1">Banner Pengumuman Publik (Header Atas)</label>
                <input
                  type="text"
                  value={business.announcementBanner}
                  onChange={(e) => setBusiness((p) => ({ ...p, announcementBanner: e.target.value }))}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                />
              </div>

              <div className="text-xs space-y-2">
                <label className="block font-bold text-stone-600">Tutup Tanggal Manual (Libur / Penuh)</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={blockDateInput}
                    onChange={(e) => setBlockDateInput(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={handleAddBlockedDate}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-brand-dark text-amber-300 font-bold cursor-pointer"
                  >
                    <CalendarOff className="w-3.5 h-3.5" /> Blokir Tanggal
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(business.blockedDates || []).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleRemoveBlockedDate(d)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 font-mono font-bold cursor-pointer"
                    >
                      <span>{d}</span>
                      <span>×</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-bold text-stone-600 mb-1">Syarat &amp; Ketentuan (satu poin per baris)</label>
                <textarea
                  rows={4}
                  value={termsText}
                  onChange={(e) => setTermsText(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                />
              </div>
            </div>
          )}

          {/* =========================================
              4. PROFIL PERUSAHAAN & TESTIMONI
          ========================================= */}
          {section === 'profile' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-4 text-xs">
                <h4 className="font-extrabold text-sm text-brand-dark">Profil Perusahaan &amp; Sertifikasi</h4>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Headline Utama</label>
                  <input
                    type="text"
                    value={companyProfile.headline}
                    onChange={(e) => setCompanyProfile((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Ringkasan Profil</label>
                  <textarea
                    rows={3}
                    value={companyProfile.summary}
                    onChange={(e) => setCompanyProfile((p) => ({ ...p, summary: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Daftar Sertifikasi (satu per baris)</label>
                  <textarea
                    rows={3}
                    value={companyProfile.certificationsText}
                    onChange={(e) => setCompanyProfile((p) => ({ ...p, certificationsText: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-brand-dark">Editor Testimoni Klien</h4>
                  <button
                    type="button"
                    onClick={handleAddTestimonial}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-stone-300 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Testimoni
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {testimonials.map((t, idx) => (
                    <div key={t.id} className="bg-white rounded-2xl border border-stone-200 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={t.clientName}
                          onChange={(e) =>
                            setTestimonials((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, clientName: e.target.value } : item))
                            )
                          }
                          className="flex-1 font-extrabold text-brand-dark border-b border-stone-200 pb-1 focus:outline-none"
                        />
                        <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <input
                            type="text"
                            value={t.rating}
                            onChange={(e) =>
                              setTestimonials((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, rating: e.target.value } : item))
                              )
                            }
                            className="w-8 text-center font-bold focus:outline-none"
                          />
                        </span>
                        <button
                          type="button"
                          onClick={() => setTestimonials((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={t.organization}
                          placeholder="Organisasi / Acara"
                          onChange={(e) =>
                            setTestimonials((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, organization: e.target.value } : item))
                            )
                          }
                          className="rounded-lg border border-stone-200 px-2 py-1 text-[11px]"
                        />
                        <input
                          type="text"
                          value={t.eventType}
                          placeholder="Jenis Event"
                          onChange={(e) =>
                            setTestimonials((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, eventType: e.target.value } : item))
                            )
                          }
                          className="rounded-lg border border-stone-200 px-2 py-1 text-[11px]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={t.quote}
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, quote: e.target.value } : item))
                          )
                        }
                        className="w-full text-stone-600 focus:outline-none rounded-lg border border-stone-200 p-2"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =========================================
              5. FAQ PELANGGAN
          ========================================= */}
          {section === 'faq' && (
            <div className="rounded-3xl border border-stone-200 bg-[#FBF9F5] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-brand-dark">Editor FAQ Pelanggan</h4>
                <button
                  type="button"
                  onClick={handleAddFaq}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-stone-300 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah FAQ
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {faq.map((item, idx) => (
                  <div key={item.id} className="bg-white rounded-2xl border border-stone-200 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.question}
                        onChange={(e) =>
                          setFaq((prev) => prev.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f)))
                        }
                        className="flex-1 font-bold text-brand-dark border-b border-stone-200 pb-1 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setFaq((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={item.answer}
                      onChange={(e) =>
                        setFaq((prev) => prev.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f)))
                      }
                      className="w-full text-stone-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </form>
  );
}
