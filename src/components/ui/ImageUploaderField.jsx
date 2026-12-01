import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Trash2, Upload } from 'lucide-react';
import { compressImageFile, estimateDataUrlBytes, formatKb, resolveMediaUrl } from '../../utils/media.js';

export function ImageUploaderField({
  label = 'Foto Hidangan',
  value = '',
  onChange,
  helperText = 'Unggah langsung dari perangkat (otomatis dikompres) atau tempel URL gambar.',
}) {
  const fileInputRef = useRef(null);
  const [mode, setMode] = useState(value && /^https?:\/\//i.test(value) ? 'url' : 'upload');
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const previewSrc = resolveMediaUrl(value);
  const isDataUrl = typeof value === 'string' && value.startsWith('data:image/');
  const sizeLabel = isDataUrl ? formatKb(estimateDataUrlBytes(value)) : '';

  const processFile = async (file) => {
    if (!file) return;
    setLocalError('');
    setBusy(true);
    try {
      const compressed = await compressImageFile(file);
      onChange?.(compressed);
    } catch (err) {
      setLocalError(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-[11px] font-bold uppercase text-stone-600">{label}</label>
        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              mode === 'upload' ? 'bg-brand-dark text-amber-300' : 'text-stone-600 hover:text-brand-dark'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Upload Foto</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              mode === 'url' ? 'bg-brand-dark text-amber-300' : 'text-stone-600 hover:text-brand-dark'
            }`}
          >
            <Link2 className="w-3 h-3" />
            <span>URL Gambar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
        <div className="sm:col-span-4">
          <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-stone-200 bg-stone-100 flex items-center justify-center">
            {previewSrc ? (
              <>
                <img src={previewSrc} alt="Preview foto hidangan" className="w-full h-full object-cover" />
                <button
                  type="button"
                  title="Hapus foto"
                  aria-label="Hapus foto"
                  onClick={() => onChange?.('')}
                  className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {sizeLabel && (
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 text-amber-300">
                    {sizeLabel}
                  </span>
                )}
              </>
            ) : (
              <div className="text-center px-3 py-4 text-stone-400">
                <ImageIcon className="w-6 h-6 mx-auto mb-1" />
                <p className="text-[10px] font-semibold">Belum ada foto</p>
              </div>
            )}
          </div>
        </div>

        <div className="sm:col-span-8 flex flex-col justify-between gap-2">
          {mode === 'upload' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const dropped = e.dataTransfer?.files?.[0];
                if (dropped) processFile(dropped);
              }}
              className={`flex-1 rounded-xl border-2 border-dashed p-3.5 flex flex-col items-center justify-center text-center transition-colors ${
                dragActive ? 'border-amber-500 bg-amber-50/70' : 'border-stone-300 bg-white hover:border-emerald-700'
              }`}
            >
              <input
                key="file-input"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label={`Unggah ${label}`}
                onChange={(e) => processFile(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-dark text-amber-300 text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{busy ? 'Mengompres foto...' : 'Pilih Foto dari Perangkat'}</span>
              </button>
              <p className="text-[11px] text-stone-500 mt-1.5">
                JPG, PNG, atau WebP • Tarik &amp; lepas di sini (auto-kompres ringan)
              </p>
            </div>
          ) : (
            <div className="flex-1 rounded-xl border border-stone-200 bg-white p-3 flex flex-col justify-center gap-1.5">
              <input
                key="url-input"
                type="text"
                value={isDataUrl ? '' : value || ''}
                onChange={(e) => onChange?.(e.target.value)}
                placeholder="https://... atau images/menu/royal-buffet.jpg"
                aria-label={`URL ${label}`}
                className="w-full rounded-lg border border-stone-300 bg-[#FAF8F5] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
              <p className="text-[10px] text-stone-500">{helperText}</p>
            </div>
          )}

          {localError && <p className="text-[11px] font-bold text-rose-700">{localError}</p>}
        </div>
      </div>
    </div>
  );
}
