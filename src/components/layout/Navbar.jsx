import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calculator,
  ChefHat,
  Code2,
  Home,
  Info,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ROLE_META, ROLES } from '../../config/rbac.js';
import { useApp } from '../../context/AppContext.jsx';
import { EASE_SILK, SPRING_SNAPPY } from '../ui/MotionPrimitives.jsx';

const IS_DEV_PREVIEW = Boolean(import.meta.env.BASE_URL?.includes('/preview'));

export const PUBLIC_TABS = [
  { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
  { id: 'paket', label: 'Menu Paket', shortLabel: 'Paket', icon: LayoutGrid },
  { id: 'additional', label: 'Additional Menu', shortLabel: 'Additional', icon: UtensilsCrossed },
  { id: 'booking', label: 'Booking & Jadwal', shortLabel: 'Booking', icon: Calculator },
  { id: 'info', label: 'Profil & FAQ', shortLabel: 'Profil', icon: Info },
];

export function Navbar({ activePublicTab = 'beranda', onSelectPublicTab, selectedStallCount = 0, onOpenTeamAuth }) {
  const {
    activeRole,
    activeView,
    navigateView,
    config,
    orders,
    quickSwitchDemoRole,
    logoutToClient,
  } = useApp();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { brand, business, featureFlags } = config;
  const activeOrdersCount = orders.filter((o) => o.status !== 'Selesai').length;
  const isStaff = activeRole !== ROLES.CLIENT;
  const showDemoSwitcher = Boolean(featureFlags?.enableDemoQuickSwitch) || activeRole === ROLES.DEVELOPER;
  const showPortal = featureFlags?.enableClientPortal !== false;

  const handleSelectTab = (tabId) => {
    setMobileOpen(false);
    if (activeView !== 'showcase') {
      navigateView('showcase');
    }
    onSelectPublicTab?.(tabId);
  };

  const goTo = (view) => {
    setMobileOpen(false);
    navigateView(view);
  };

  const staffLinks = [
    activeRole === ROLES.KITCHEN && { view: 'kitchen', label: 'Dapur', icon: ChefHat },
    (activeRole === ROLES.ADMIN || activeRole === ROLES.DEVELOPER) && {
      view: 'admin',
      label: 'Admin',
      icon: LayoutDashboard,
      count: activeOrdersCount,
    },
    activeRole === ROLES.DEVELOPER && { view: 'developer', label: 'Dev Config', icon: Code2 },
  ].filter(Boolean);

  return (
    <header className="no-print shrink-0 sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-stone-200/65 text-brand-dark transition-colors">
      <AnimatePresence initial={false}>
        {business?.announcementBanner && activeView === 'showcase' && !bannerDismissed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_SILK }}
            className="overflow-hidden bg-brand-dark text-amber-200/95 text-[11px] font-medium"
          >
            <div className="sc-container py-1.5 flex items-center justify-center gap-2 relative pr-8">
              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate tracking-wide">{business.announcementBanner}</span>
              <button
                type="button"
                aria-label="Sembunyikan pengumuman"
                onClick={() => setBannerDismissed(true)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 text-emerald-200 hover:text-white cursor-pointer transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sc-container h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => handleSelectTab('beranda')}
          className="flex items-center gap-2.5 text-left cursor-pointer group min-w-0 shrink-0"
        >
          <motion.div
            whileHover={{ scale: 1.06, rotate: -4 }}
            whileTap={{ scale: 0.95 }}
            className="w-9 h-9 rounded-2xl bg-gradient-to-br from-brand-dark to-emerald-800 flex items-center justify-center text-amber-300 shadow-md shadow-emerald-950/15 ring-1 ring-amber-400/30 shrink-0"
          >
            <Utensils className="w-4 h-4 stroke-[2.3]" />
          </motion.div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base leading-none tracking-tight text-brand-dark">
                {brand?.shortName || 'SAJIAN'}
              </span>
              <span className="text-amber-600 font-semibold leading-none tracking-widest text-[11px] uppercase">
                {brand?.subName || 'CATERING'}
              </span>
              {IS_DEV_PREVIEW && (
                <span className="shrink-0 whitespace-nowrap text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300/70 font-extrabold">
                  Dev
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Ultra-Clean Floating Pill Nav with Framer Motion layoutId */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-0.5 bg-stone-100/85 p-1 rounded-full ring-1 ring-black/[0.04]"
        >
          {PUBLIC_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === 'showcase' && activePublicTab === tab.id;
            const showBadge = (tab.id === 'additional' || tab.id === 'booking') && selectedStallCount > 0;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-amber-300' : 'text-stone-600 hover:text-brand-dark'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="public-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-brand-dark shadow-md shadow-emerald-950/20"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{tab.label}</span>
                {showBadge && (
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-nums ${
                      isActive ? 'bg-amber-400 text-emerald-950' : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {selectedStallCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {isStaff && (
            <div className="hidden md:flex items-center gap-1.5 pr-2 mr-0.5 border-r border-stone-200">
              {staffLinks.map(({ view, label, icon: Icon, count }) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => goTo(view)}
                  className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    activeView === view
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'bg-stone-100 text-brand-dark hover:bg-stone-200/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                  {typeof count === 'number' && (
                    <span className="px-1.5 rounded-full bg-brand-dark text-amber-300 text-[10px] tabular-nums">{count}</span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={logoutToClient}
                title="Keluar ke Mode Klien"
                aria-label="Keluar ke Mode Klien"
                className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {showPortal && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => goTo('client-portal')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 h-8 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeView === 'client-portal'
                  ? 'bg-brand-dark text-amber-300 shadow-md'
                  : 'bg-emerald-50 hover:bg-emerald-100/80 text-brand-dark ring-1 ring-emerald-900/15'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Portal Klien</span>
              <span className="sm:hidden">Portal</span>
            </motion.button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200/80 text-brand-dark cursor-pointer transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE_SILK }}
            className="md:hidden overflow-hidden border-t border-stone-200/70 bg-white/95 backdrop-blur-xl"
          >
            <div className="sc-container py-3 grid gap-1">
              {PUBLIC_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeView === 'showcase' && activePublicTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                      isActive ? 'bg-brand-dark text-amber-300' : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
              {isStaff ? (
                <div className="mt-2 pt-3 border-t border-stone-200 grid grid-cols-2 gap-2">
                  {staffLinks.map(({ view, label, icon: Icon }) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => goTo(view)}
                      className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                        activeView === view ? 'bg-amber-400 text-emerald-950' : 'bg-stone-100 text-brand-dark'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logoutToClient();
                    }}
                    className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              ) : (
                <div className="mt-2 pt-3 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenTeamAuth?.(ROLES.ADMIN);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-brand-dark text-xs font-bold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Login Admin &amp; Tim</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showDemoSwitcher && (
        <div className="bg-emerald-950 text-white border-t border-emerald-900 py-1.5">
          <div className="sc-container flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Demo Quick-Switch POV (Aktif: {ROLE_META[activeRole]?.shortLabel}):</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: ROLES.CLIENT, label: 'Klien', icon: Store },
                { id: ROLES.KITCHEN, label: 'Admin Dapur', icon: ChefHat },
                { id: ROLES.ADMIN, label: 'Administrator', icon: LayoutDashboard },
                { id: ROLES.DEVELOPER, label: 'Pengembang', icon: Code2 },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => quickSwitchDemoRole(id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold transition-colors cursor-pointer ${
                    activeRole === id ? 'bg-amber-400 text-emerald-950' : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => onOpenTeamAuth?.(ROLES.ADMIN)}
                className="px-2.5 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-amber-200 font-semibold cursor-pointer"
              >
                Halaman Login
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
