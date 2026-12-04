import React from 'react';
import { RefreshCw, RotateCcw, ShieldAlert } from 'lucide-react';

export class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala saat menampilkan halaman.',
    };
  }

  componentDidCatch(error, info) {
    // Keep lightweight diagnostic in console without crashing recovery UI.
    console.error('[SajianCatering] UI ErrorBoundary caught:', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      const keysToClear = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith('sajian_')) keysToClear.push(key);
      }
      keysToClear.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage failures in restricted contexts.
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] text-stone-800 flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white/95 rounded-[28px] p-7 shadow-xl ring-1 ring-black/[0.06] text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-extrabold text-emerald-950">
                Tampilan Perlu Dimuat Ulang
              </h1>
              <p className="text-xs text-stone-600 leading-relaxed">
                Aplikasi mendeteksi gangguan rendering sementara agar layar tidak kosong. Klik tombol di bawah untuk memulihkan tampilan secara instan.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-950 text-amber-300 font-extrabold text-xs shadow-md cursor-pointer hover:opacity-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Cache Lokal</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
