import React, { useState } from 'react';
import {
  AlertCircle,
  Edit3,
  Eye,
  EyeOff,
  LayoutGrid,
  Plus,
  Star,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/format.js';
import { resolveMediaUrl } from '../../utils/media.js';
import { ImageUploaderField } from '../../components/ui/ImageUploaderField.jsx';
import { TopDownPlateSVG } from '../../components/ui/PlateIllustration.jsx';

const EMPTY_PKG_FORM = {
  id: '',
  name: '',
  category: 'Prasmanan',
  plateStyle: 'buffet',
  imageUrl: '',
  price: 58000,
  hpp: 32000,
  minOrder: 40,
  chefName: 'Chef Feny Maharani',
  servingNote: 'Porsi penuh + perlengkapan saji standar Sajian Catering',
  allergensText: '',
  equipmentText: 'Chafing Dish Roll-Top\nPramusaji Berseragam',
  itemsText: '',
  isActive: true,
};

const EMPTY_STALL_FORM = {
  id: '',
  name: '',
  price: 22000,
  hpp: 11000,
  description: '',
  imageUrl: '',
  isActive: true,
};

export function AdminCatalogTab() {
  const { packages, stalls, savePackage, deletePackage, saveStall, deleteStall } = useApp();
  const [subTab, setSubTab] = useState('packages');

  // Package form state
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [pkgForm, setPkgForm] = useState(EMPTY_PKG_FORM);
  const [pkgError, setPkgError] = useState('');

  // Stall / Additional Menu form state
  const [showStallForm, setShowStallForm] = useState(false);
  const [stallForm, setStallForm] = useState(EMPTY_STALL_FORM);
  const [stallError, setStallError] = useState('');

  const startCreatePkg = () => {
    setPkgForm(EMPTY_PKG_FORM);
    setPkgError('');
    setShowPkgForm(true);
  };

  const startEditPkg = (pkg) => {
    setPkgForm({
      id: pkg.id,
      name: pkg.name,
      category: pkg.category,
      plateStyle: pkg.plateStyle || 'buffet',
      imageUrl: pkg.imageUrl || '',
      price: pkg.price,
      hpp: pkg.hpp || 0,
      minOrder: pkg.minOrder,
      chefName: pkg.chefName || 'Chef Feny Maharani',
      servingNote: pkg.servingNote || '',
      allergensText: (pkg.allergens || []).join(', '),
      equipmentText: (pkg.equipment || []).join('\n'),
      itemsText: (pkg.items || []).join('\n'),
      isActive: pkg.isActive !== false,
    });
    setPkgError('');
    setShowPkgForm(true);
  };

  const handleSavePkg = async (e) => {
    e.preventDefault();
    setPkgError('');
    if (!pkgForm.name.trim()) return setPkgError('Nama paket wajib diisi.');
    if (Number(pkgForm.hpp) >= Number(pkgForm.price)) return setPkgError('HPP harus lebih kecil dari harga jual.');
    const items = pkgForm.itemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return setPkgError('Isi minimal 1 item menu (satu per baris).');

    try {
      await savePackage({
        id: pkgForm.id || undefined,
        name: pkgForm.name.trim(),
        category: pkgForm.category,
        plateStyle: pkgForm.plateStyle,
        imageUrl: pkgForm.imageUrl.trim(),
        price: Number(pkgForm.price),
        hpp: Number(pkgForm.hpp),
        minOrder: Number(pkgForm.minOrder),
        chefName: pkgForm.chefName.trim(),
        servingNote: pkgForm.servingNote.trim(),
        allergens: pkgForm.allergensText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        equipment: pkgForm.equipmentText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        items,
        isActive: pkgForm.isActive,
      });
      setShowPkgForm(false);
    } catch (err) {
      setPkgError(err.message);
    }
  };

  const startCreateStall = () => {
    setStallForm(EMPTY_STALL_FORM);
    setStallError('');
    setShowStallForm(true);
  };

  const startEditStall = (stall) => {
    setStallForm({
      id: stall.id,
      name: stall.name,
      price: stall.price,
      hpp: stall.hpp || 0,
      description: stall.description || '',
      imageUrl: stall.imageUrl || '',
      isActive: stall.isActive !== false,
    });
    setStallError('');
    setShowStallForm(true);
  };

  const handleSaveStall = async (e) => {
    e.preventDefault();
    setStallError('');
    if (!stallForm.name.trim()) return setStallError('Nama additional menu wajib diisi.');
    if (!stallForm.description.trim()) return setStallError('Deskripsi singkat wajib diisi.');
    if (Number(stallForm.hpp) >= Number(stallForm.price)) {
      return setStallError('HPP harus lebih kecil dari harga jual.');
    }

    try {
      await saveStall({
        id: stallForm.id || undefined,
        name: stallForm.name.trim(),
        price: Number(stallForm.price),
        hpp: Number(stallForm.hpp),
        description: stallForm.description.trim(),
        imageUrl: stallForm.imageUrl.trim(),
        isActive: stallForm.isActive,
      });
      setShowStallForm(false);
    } catch (err) {
      setStallError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-lg text-brand-dark">Manajemen Katalog Menu, Additional &amp; Foto</h3>
          <p className="text-xs text-stone-500">
            Kelola paket utama maupun additional menu / pondokan beserta foto realistis dan margin profit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setSubTab('packages');
                setShowStallForm(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                subTab === 'packages' ? 'bg-brand-dark text-amber-300 shadow-sm' : 'text-stone-600 hover:text-brand-dark'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Paket Utama ({packages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('stalls');
                setShowPkgForm(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                subTab === 'stalls' ? 'bg-brand-dark text-amber-300 shadow-sm' : 'text-stone-600 hover:text-brand-dark'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Additional Menu ({stalls.length})</span>
            </button>
          </div>

          {subTab === 'packages' ? (
            <button
              type="button"
              onClick={startCreatePkg}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent text-brand-dark font-extrabold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Paket Baru</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startCreateStall}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent text-brand-dark font-extrabold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Additional Menu</span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================
          SUB-TAB 1: PAKET MENU UTAMA
      ========================================= */}
      {subTab === 'packages' && (
        <div className="space-y-5">
          {showPkgForm && (
            <form onSubmit={handleSavePkg} className="rounded-2xl border border-emerald-200 bg-[#FAF8F5] p-5 space-y-4">
              <h4 className="font-extrabold text-sm text-brand-dark">
                {pkgForm.id ? `Edit Paket: ${pkgForm.name}` : 'Tambah Paket Catering Baru'}
              </h4>

              <ImageUploaderField
                label="Foto Asli Paket Menu"
                value={pkgForm.imageUrl}
                onChange={(nextUrl) => setPkgForm((p) => ({ ...p, imageUrl: nextUrl }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Nama Paket *</label>
                  <input
                    type="text"
                    required
                    value={pkgForm.name}
                    onChange={(e) => setPkgForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Kategori</label>
                  <select
                    value={pkgForm.category}
                    onChange={(e) => setPkgForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  >
                    {['Prasmanan', 'Nasi Box', 'Tumpeng', 'Snack Box', 'Live Stall'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Harga Jual (Rp) *</label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={pkgForm.price}
                    onChange={(e) => setPkgForm((p) => ({ ...p, price: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">HPP Internal (Rp) *</label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={pkgForm.hpp}
                    onChange={(e) => setPkgForm((p) => ({ ...p, hpp: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Min. Order (pax)</label>
                  <input
                    type="number"
                    min={1}
                    value={pkgForm.minOrder}
                    onChange={(e) => setPkgForm((p) => ({ ...p, minOrder: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Gaya Ilustrasi Cadangan</label>
                  <select
                    value={pkgForm.plateStyle}
                    onChange={(e) => setPkgForm((p) => ({ ...p, plateStyle: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  >
                    <option value="buffet">Buffet</option>
                    <option value="bento">Bento</option>
                    <option value="tumpeng">Tumpeng</option>
                    <option value="roast">Roast</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Catatan Porsi</label>
                  <input
                    type="text"
                    value={pkgForm.servingNote}
                    onChange={(e) => setPkgForm((p) => ({ ...p, servingNote: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Alergen (pisahkan koma)</label>
                  <input
                    type="text"
                    value={pkgForm.allergensText}
                    onChange={(e) => setPkgForm((p) => ({ ...p, allergensText: e.target.value }))}
                    placeholder="Contoh: Kacang, Udang"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Daftar Menu (satu per baris) *</label>
                  <textarea
                    rows={4}
                    required
                    value={pkgForm.itemsText}
                    onChange={(e) => setPkgForm((p) => ({ ...p, itemsText: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Perlengkapan (satu per baris)</label>
                  <textarea
                    rows={4}
                    value={pkgForm.equipmentText}
                    onChange={(e) => setPkgForm((p) => ({ ...p, equipmentText: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              {pkgError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pkgError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPkgForm(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-dark text-amber-300 text-xs font-extrabold cursor-pointer"
                >
                  Simpan Paket
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((p) => {
              const margin = p.price > 0 ? Math.round(((p.price - (p.hpp || 0)) / p.price) * 100) : 0;
              const imgSrc = resolveMediaUrl(p.imageUrl);
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                    p.isActive === false ? 'bg-stone-50 border-stone-200 opacity-70' : 'bg-white border-stone-200'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      {imgSrc ? (
                        <img src={imgSrc} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <TopDownPlateSVG styleType={p.plateStyle} size="small" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-brand-dark/90 text-amber-300">
                          {p.category}
                        </span>
                        <button
                          type="button"
                          title={p.isActive === false ? 'Aktifkan paket' : 'Sembunyikan dari katalog publik'}
                          onClick={() => savePackage({ ...p, isActive: p.isActive === false })}
                          className="p-1.5 rounded-lg bg-white/95 border border-stone-200 hover:bg-stone-100 cursor-pointer shadow-sm"
                        >
                          {p.isActive === false ? (
                            <EyeOff className="w-3.5 h-3.5 text-stone-500" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div>
                        <h4 className="font-extrabold text-sm text-brand-dark">{p.name}</h4>
                        <p className="text-[11px] text-stone-500">
                          {p.chefName} • <Star className="w-3 h-3 inline text-amber-500" /> {p.rating}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-xs">
                        <div>
                          <p className="text-[10px] text-stone-500">Jual</p>
                          <p className="font-extrabold text-brand-dark tabular-nums">{formatRupiah(p.price)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-stone-500">HPP</p>
                          <p className="font-bold text-stone-700 tabular-nums">{formatRupiah(p.hpp || 0)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-stone-500">Margin</p>
                          <p className="font-extrabold text-amber-700 tabular-nums">{margin}%</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPkg(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 text-[11px] font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePackage(p.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-[11px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================
          SUB-TAB 2: ADDITIONAL MENU / PONDOKAN
      ========================================= */}
      {subTab === 'stalls' && (
        <div className="space-y-5">
          {showStallForm && (
            <form onSubmit={handleSaveStall} className="rounded-2xl border border-amber-300 bg-[#FAF8F5] p-5 space-y-4">
              <h4 className="font-extrabold text-sm text-brand-dark">
                {stallForm.id ? `Edit Additional Menu: ${stallForm.name}` : 'Tambah Additional Menu / Pondokan Baru'}
              </h4>

              <ImageUploaderField
                label="Foto Asli Additional Menu"
                value={stallForm.imageUrl}
                onChange={(nextUrl) => setStallForm((s) => ({ ...s, imageUrl: nextUrl }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                    Nama Additional Menu / Pondokan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dimsum Artisan Live Steamer"
                    value={stallForm.name}
                    onChange={(e) => setStallForm((s) => ({ ...s, name: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Harga Jual / Pax (Rp) *</label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={stallForm.price}
                    onChange={(e) => setStallForm((s) => ({ ...s, price: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">HPP Internal / Pax (Rp) *</label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={stallForm.hpp}
                    onChange={(e) => setStallForm((s) => ({ ...s, hpp: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stallForm.isActive}
                      onChange={(e) => setStallForm((s) => ({ ...s, isActive: e.target.checked }))}
                      className="w-4 h-4 rounded accent-emerald-900"
                    />
                    <span>Tampilkan di Katalog Publik</span>
                  </label>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">Deskripsi Singkat *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Jelaskan komposisi porsi dan keunggulan pondokan ini..."
                    value={stallForm.description}
                    onChange={(e) => setStallForm((s) => ({ ...s, description: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {stallError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{stallError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStallForm(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-dark text-amber-300 text-xs font-extrabold cursor-pointer"
                >
                  Simpan Additional Menu
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stalls.map((stall) => {
              const margin = stall.price > 0 ? Math.round(((stall.price - (stall.hpp || 0)) / stall.price) * 100) : 0;
              const imgSrc = resolveMediaUrl(stall.imageUrl);
              return (
                <div
                  key={stall.id}
                  className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                    stall.isActive === false ? 'bg-stone-50 border-stone-200 opacity-70' : 'bg-white border-stone-200'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      {imgSrc ? (
                        <img src={imgSrc} alt={stall.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-950 text-amber-300/80">
                          <UtensilsCrossed className="w-7 h-7" />
                          <span className="text-[10px] font-bold mt-1">Belum ada foto</span>
                        </div>
                      )}
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-brand-dark/90 text-amber-300">
                          Additional
                        </span>
                        <button
                          type="button"
                          title={stall.isActive === false ? 'Aktifkan additional menu' : 'Sembunyikan dari katalog publik'}
                          onClick={() => saveStall({ ...stall, isActive: stall.isActive === false })}
                          className="p-1.5 rounded-lg bg-white/95 border border-stone-200 hover:bg-stone-100 cursor-pointer shadow-sm"
                        >
                          {stall.isActive === false ? (
                            <EyeOff className="w-3.5 h-3.5 text-stone-500" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div>
                        <h4 className="font-extrabold text-sm text-brand-dark">{stall.name}</h4>
                        <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5">{stall.description}</p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-xs">
                        <div>
                          <p className="text-[10px] text-stone-500">Jual</p>
                          <p className="font-extrabold text-brand-dark tabular-nums">{formatRupiah(stall.price)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-stone-500">HPP</p>
                          <p className="font-bold text-stone-700 tabular-nums">{formatRupiah(stall.hpp || 0)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-stone-500">Margin</p>
                          <p className="font-extrabold text-amber-700 tabular-nums">{margin}%</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEditStall(stall)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 text-[11px] font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStall(stall.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-[11px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
