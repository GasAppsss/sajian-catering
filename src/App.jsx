import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, Lock, MapPin, Phone } from 'lucide-react';
import { Navbar, PUBLIC_TABS } from './components/layout/Navbar.jsx';
import { FloatingWhatsAppButton } from './components/shared/FloatingWhatsAppButton.jsx';
import { OrderTrackerModal } from './components/shared/OrderTrackerModal.jsx';
import { PackageDetailDrawer } from './components/shared/PackageDetailDrawer.jsx';
import {
  BubbleAmbientField,
  PageTransitionStage,
  SPRING_BUBBLE,
  SPRING_BUBBLE_POP,
} from './components/ui/MotionPrimitives.jsx';
import { ROLES, SCOPES } from './config/rbac.js';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { AdditionalMenuSection } from './features/client/AdditionalMenuSection.jsx';
import { BookingCalculator } from './features/client/BookingCalculator.jsx';
import { HeroShowcase } from './features/client/HeroShowcase.jsx';
import { InfoAndFaqSection } from './features/client/InfoAndFaqSection.jsx';
import { PackageCatalogSection } from './features/client/PackageCatalogSection.jsx';
import { getDateOffset } from './utils/format.js';

const AdminDashboardView = lazy(() =>
  import('./features/admin/AdminDashboardView.jsx').then((m) => ({ default: m.AdminDashboardView }))
);
const StaffAuthPage = lazy(() =>
  import('./features/auth/StaffAuthPage.jsx').then((m) => ({ default: m.StaffAuthPage }))
);
const ClientPortalView = lazy(() =>
  import('./features/client/ClientPortalView.jsx').then((m) => ({ default: m.ClientPortalView }))
);
const DeveloperConsoleView = lazy(() =>
  import('./features/developer/DeveloperConsoleView.jsx').then((m) => ({ default: m.DeveloperConsoleView }))
);
const KitchenDashboardView = lazy(() =>
  import('./features/kitchen/KitchenDashboardView.jsx').then((m) => ({ default: m.KitchenDashboardView }))
);

const TAB_ORDER = PUBLIC_TABS.map((t) => t.id);

function parseTabFromHash(rawHash = '') {
  const clean = String(rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return TAB_ORDER.includes(clean) ? clean : 'beranda';
}

function PortalLoadingFallback() {
  return (
    <div className="flex-1 min-h-[60vh] flex items-center justify-center bg-[#FBF9F5] p-6">
      <div className="surface-glass rounded-3xl px-6 py-4 flex items-center gap-3 text-xs font-bold text-brand-dark">
        <span className="w-4 h-4 rounded-full border-2 border-emerald-900/20 border-t-emerald-900 animate-spin" />
        <span>Memuat modul portal...</span>
      </div>
    </div>
  );
}

function AppShell() {
  const {
    activeRole,
    activeView,
    navigateView,
    hasScope,
    config,
    packages,
    calendarDates,
    toastMessage,
  } = useApp();

  const activePackages = packages.filter((p) => p.isActive !== false);
  const firstAvailableDate =
    calendarDates.find((d) => d.status !== 'Penuh')?.dateStr || getDateOffset(3);

  const [activePublicTab, setActivePublicTab] = useState(() =>
    typeof window !== 'undefined' ? parseTabFromHash(window.location.hash) : 'beranda'
  );
  const activeTabRef = useRef(activePublicTab);
  activeTabRef.current = activePublicTab;

  const [tabDirection, setTabDirection] = useState(1);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [selectedPkgId, setSelectedPkgId] = useState(activePackages[0]?.id || 'pkg-1');
  const [pax, setPax] = useState(activePackages[0]?.minOrder || 50);
  const [eventDate, setEventDate] = useState(firstAvailableDate);
  const [selectedStalls, setSelectedStalls] = useState({});
  const [formError, setFormError] = useState('');

  const [drawerPkg, setDrawerPkg] = useState(null);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [portalOrder, setPortalOrder] = useState(null);
  const [authPortalPreset, setAuthPortalPreset] = useState({
    initialRole: ROLES.ADMIN,
    initialMode: 'login',
  });

  const selectedStallCount = Object.values(selectedStalls).filter((s) => s?.selected).length;

  const switchPublicTab = useCallback((nextTab, { syncHash = true } = {}) => {
    const validTab = TAB_ORDER.includes(nextTab) ? nextTab : 'beranda';
    const prevIdx = TAB_ORDER.indexOf(activeTabRef.current);
    const nextIdx = TAB_ORDER.indexOf(validTab);
    if (prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx) {
      setTabDirection(nextIdx > prevIdx ? 1 : -1);
    }
    setActivePublicTab(validTab);

    if (syncHash && typeof window !== 'undefined') {
      const targetHash = `#${validTab}`;
      if (window.location.hash.toLowerCase() !== targetHash) {
        try {
          window.history.pushState(
            { tab: validTab },
            '',
            `${window.location.pathname}${window.location.search}${targetHash}`
          );
        } catch {
          window.location.hash = targetHash;
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncFromLocation = () => {
      const clean = String(window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
      const targetTab = TAB_ORDER.includes(clean) ? clean : 'beranda';
      switchPublicTab(targetTab, { syncHash: false });
      if (TAB_ORDER.includes(clean) && (activeView === 'client-portal' || activeView === 'staff-login')) {
        navigateView('showcase');
      }
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [activeView, navigateView, switchPublicTab]);

  const openStaffAuthPage = (initialRole = ROLES.ADMIN, initialMode = 'login') => {
    setAuthPortalPreset({ initialRole, initialMode });
    navigateView('staff-login');
  };

  const didReadQueryRef = useRef(false);

  useEffect(() => {
    if (!didReadQueryRef.current) {
      didReadQueryRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const loginParam = params.get('login');
      if (params.get('dev') === '1' || loginParam === 'developer') {
        setAuthPortalPreset({ initialRole: ROLES.DEVELOPER, initialMode: 'login' });
        navigateView('staff-login');
      } else if (loginParam === 'forgot') {
        setAuthPortalPreset({ initialRole: ROLES.ADMIN, initialMode: 'forgot' });
        navigateView('staff-login');
      } else if (loginParam === 'admin') {
        setAuthPortalPreset({ initialRole: ROLES.ADMIN, initialMode: 'login' });
        navigateView('staff-login');
      } else if (params.get('portal') === 'staff' || loginParam === 'kitchen') {
        setAuthPortalPreset({ initialRole: ROLES.KITCHEN, initialMode: 'login' });
        navigateView('staff-login');
      }
    }

    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setAuthPortalPreset({ initialRole: ROLES.DEVELOPER, initialMode: 'login' });
        navigateView('staff-login');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateView]);

  const handleSelectShowcaseIndex = (newIdx) => {
    const total = activePackages.length || 1;
    const normalized = ((newIdx % total) + total) % total;
    setShowcaseIdx(normalized);
    const target = activePackages[normalized];
    if (target) {
      setSelectedPkgId(target.id);
      setPax((prev) => (prev < target.minOrder ? target.minOrder : prev));
    }
  };

  const handleSelectPackageForBooking = (pkg) => {
    if (pkg) {
      const idx = activePackages.findIndex((p) => p.id === pkg.id);
      if (idx !== -1) setShowcaseIdx(idx);
      setSelectedPkgId(pkg.id);
      setPax((prev) => (prev < (pkg.minOrder || 25) ? pkg.minOrder || 25 : prev));
    }
    navigateView('showcase');
    switchPublicTab('booking');
  };

  const handleToggleStall = (stallId) => {
    setSelectedStalls((prev) => {
      if (prev[stallId]?.selected) {
        const next = { ...prev };
        delete next[stallId];
        return next;
      }
      return { ...prev, [stallId]: { selected: true, pax: Math.max(40, pax) } };
    });
  };

  const handleStallPaxChange = (stallId, nextPax) => {
    setSelectedStalls((prev) => ({
      ...prev,
      [stallId]: { selected: true, pax: Math.max(10, Number(nextPax) || 10) },
    }));
  };

  const openPortalWithOrder = (order) => {
    if (order) setPortalOrder(order);
    navigateView('client-portal');
  };

  const isPublicShowcase = activeView === 'showcase';
  const reduceMotionMode = config?.themeTokens?.reduceMotion ? 'always' : 'user';

  const renderPublicTab = () => {
    if (activePublicTab === 'paket') {
      return (
        <PackageCatalogSection
          onSelectPackageForBooking={handleSelectPackageForBooking}
          onOpenDetailDrawer={(pkg) => setDrawerPkg(pkg)}
        />
      );
    }
    if (activePublicTab === 'additional') {
      return (
        <AdditionalMenuSection
          selectedStalls={selectedStalls}
          defaultPax={pax}
          onToggleStall={handleToggleStall}
          onChangeStallPax={handleStallPaxChange}
          onProceedToBooking={() => switchPublicTab('booking')}
        />
      );
    }
    if (activePublicTab === 'booking') {
      return (
        <BookingCalculator
          selectedPkgId={selectedPkgId}
          onChangePkgId={setSelectedPkgId}
          pax={pax}
          onChangePax={setPax}
          eventDate={eventDate}
          onChangeEventDate={setEventDate}
          selectedStalls={selectedStalls}
          onToggleStall={handleToggleStall}
          onChangeStallPax={handleStallPaxChange}
          formError={formError}
          onChangeFormError={setFormError}
          onOrderCreated={(ord) => setPortalOrder(ord)}
          onOpenClientPortal={openPortalWithOrder}
          onOpenAdditionalTab={() => switchPublicTab('additional')}
        />
      );
    }
    if (activePublicTab === 'info') {
      return <InfoAndFaqSection onOpenTeamAuth={openStaffAuthPage} />;
    }
    return (
      <HeroShowcase
        activeIndex={showcaseIdx}
        onSelectIndex={handleSelectShowcaseIndex}
        onSelectPackageForBooking={handleSelectPackageForBooking}
        onOpenCatalog={() => switchPublicTab('paket')}
      />
    );
  };

  const renderMainView = () => {
    if (activeView === 'developer' && hasScope(SCOPES.DEV_THEME_TOKENS_EDIT)) {
      return (
        <Suspense fallback={<PortalLoadingFallback />}>
          <DeveloperConsoleView onBackToSite={() => navigateView('showcase')} />
        </Suspense>
      );
    }
    if (activeView === 'admin' && hasScope(SCOPES.ADMIN_ANALYTICS_VIEW)) {
      return (
        <Suspense fallback={<PortalLoadingFallback />}>
          <AdminDashboardView onSwitchToShowcase={() => navigateView('showcase')} />
        </Suspense>
      );
    }
    if (activeView === 'kitchen' && hasScope(SCOPES.KITCHEN_SHEET_VIEW)) {
      return (
        <Suspense fallback={<PortalLoadingFallback />}>
          <KitchenDashboardView onBackToSite={() => navigateView('showcase')} />
        </Suspense>
      );
    }
    if (activeView === 'client-portal') {
      return (
        <Suspense fallback={<PortalLoadingFallback />}>
          <ClientPortalView
            preloadedOrder={portalOrder}
            onBackToShowcase={() => navigateView('showcase')}
            onReorderPackage={handleSelectPackageForBooking}
          />
        </Suspense>
      );
    }

    return (
      <main className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden pb-20 md:pb-0 relative bg-gradient-to-br from-[#FBF9F5] via-[#F7F3EB] to-[#EFEAE0]">
        <BubbleAmbientField />
        <PageTransitionStage viewKey={activePublicTab} direction={tabDirection} className="relative z-10 h-full w-full">
          {renderPublicTab()}
        </PageTransitionStage>
      </main>
    );
  };

  if (activeView === 'staff-login') {
    return (
      <MotionConfig reducedMotion={reduceMotionMode}>
        <div className="min-h-screen overflow-x-clip bg-[#FBF9F5] text-stone-800 font-sans selection:bg-amber-200 selection:text-emerald-950">
          <Suspense fallback={<PortalLoadingFallback />}>
            <StaffAuthPage
              initialRole={authPortalPreset.initialRole}
              initialMode={authPortalPreset.initialMode}
              onBackToSite={() => navigateView('showcase')}
            />
          </Suspense>
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                role="status"
                aria-live="polite"
                className="no-print fixed bottom-6 right-6 z-50 bg-brand-dark text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-400/50 flex items-center gap-3 text-sm font-semibold max-w-md"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={reduceMotionMode}>
      <div
        className={`${
          isPublicShowcase ? 'min-h-[100dvh] md:h-[100dvh] md:overflow-hidden' : 'min-h-screen'
        } flex flex-col overflow-x-clip bg-[#FBF9F5] text-stone-800 font-sans selection:bg-amber-200 selection:text-emerald-950`}
      >
        <Navbar
          activePublicTab={activePublicTab}
          onSelectPublicTab={switchPublicTab}
          selectedStallCount={selectedStallCount}
          onOpenTeamAuth={openStaffAuthPage}
        />

        {renderMainView()}

        {isPublicShowcase && (
          <>
            {/* Ultra-Clean Frosted Glass 1-Line Desktop Footer */}
            <footer className="no-print hidden md:flex shrink-0 h-10 bg-white/75 backdrop-blur-xl text-stone-500 border-t border-stone-200/65 items-center">
              <div className="sc-container flex items-center justify-between gap-4 text-[11px]">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-bold text-brand-dark shrink-0">
                    &copy; {new Date().getFullYear()} {config.brand?.name || 'SAJIAN CATERING'}
                  </span>
                  <span className="hidden lg:inline-flex items-center gap-1 text-stone-500 truncate">
                    <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                    <span className="truncate">{config.business?.serviceArea}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-stone-600 font-medium shrink-0">
                    <Phone className="w-3 h-3 text-emerald-700 shrink-0" />
                    <span>{config.business?.phoneDisplay}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openStaffAuthPage(ROLES.ADMIN)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 hover:bg-brand-dark hover:text-amber-300 text-stone-700 font-bold text-[11px] transition-all cursor-pointer shrink-0"
                >
                  <Lock className="w-3 h-3" />
                  <span>Portal Internal Tim</span>
                </button>
              </div>
            </footer>

            {/* Ultra-Clean Frosted Mobile Bottom App Bar */}
            <nav
              aria-label="Navigasi Bawah"
              className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-stone-200/75 grid grid-cols-5 px-1.5 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]"
            >
              {PUBLIC_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activePublicTab === tab.id;
                const showBadge = (tab.id === 'additional' || tab.id === 'booking') && selectedStallCount > 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchPublicTab(tab.id)}
                    className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl text-[10px] font-bold transition-colors cursor-pointer ${
                      isActive ? 'text-brand-dark' : 'text-stone-500'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-nav-pill"
                        transition={SPRING_BUBBLE}
                        className="absolute inset-0 rounded-2xl bg-emerald-50 ring-1 ring-emerald-900/10"
                      />
                    )}
                    <Icon className={`relative z-10 w-4 h-4 ${isActive ? 'text-brand-dark' : 'text-stone-400'}`} />
                    <span className="relative z-10 truncate max-w-full px-0.5">{tab.shortLabel}</span>
                    {showBadge && (
                      <span className="absolute top-0.5 right-2 z-20 w-4 h-4 rounded-full bg-amber-400 text-emerald-950 text-[9px] font-black flex items-center justify-center shadow-sm">
                        {selectedStallCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </>
        )}

        {isPublicShowcase && <FloatingWhatsAppButton />}

        <PackageDetailDrawer
          pkg={drawerPkg}
          onClose={() => setDrawerPkg(null)}
          onSelectPackage={(pkg) => {
            setDrawerPkg(null);
            handleSelectPackageForBooking(pkg);
          }}
        />

        <OrderTrackerModal isOpen={trackerOpen} onClose={() => setTrackerOpen(false)} />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.92 }}
              transition={SPRING_BUBBLE_POP}
              role="status"
              aria-live="polite"
              className="no-print fixed bottom-20 md:bottom-14 right-6 z-50 bg-brand-dark text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-400/50 flex items-center gap-3 text-sm font-semibold max-w-md"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {activeRole !== ROLES.CLIENT && activeView === 'showcase' && (
          <div className="no-print fixed bottom-20 md:bottom-14 left-5 z-40">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scaleX: 1.04, scaleY: 0.93 }}
              transition={SPRING_BUBBLE}
              type="button"
              onClick={() =>
                navigateView(
                  activeRole === ROLES.KITCHEN ? 'kitchen' : activeRole === ROLES.ADMIN ? 'admin' : 'developer'
                )
              }
              className="px-4 py-2 rounded-full bg-brand-dark text-amber-300 border border-amber-400/50 text-xs font-extrabold shadow-xl cursor-pointer"
            >
              Kembali ke Dashboard {activeRole.toUpperCase()}
            </motion.button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
