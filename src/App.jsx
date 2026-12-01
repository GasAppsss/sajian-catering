import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, MapPin, Phone } from 'lucide-react';
import { Navbar, PUBLIC_TABS } from './components/layout/Navbar.jsx';
import { FloatingWhatsAppButton } from './components/shared/FloatingWhatsAppButton.jsx';
import { OrderTrackerModal } from './components/shared/OrderTrackerModal.jsx';
import { PackageDetailDrawer } from './components/shared/PackageDetailDrawer.jsx';
import { ROLES, SCOPES } from './config/rbac.js';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { AdminDashboardView } from './features/admin/AdminDashboardView.jsx';
import { StaffAuthPage } from './features/auth/StaffAuthPage.jsx';
import { AdditionalMenuSection } from './features/client/AdditionalMenuSection.jsx';
import { BookingCalculator } from './features/client/BookingCalculator.jsx';
import { ClientPortalView } from './features/client/ClientPortalView.jsx';
import { HeroShowcase } from './features/client/HeroShowcase.jsx';
import { InfoAndFaqSection } from './features/client/InfoAndFaqSection.jsx';
import { PackageCatalogSection } from './features/client/PackageCatalogSection.jsx';
import { DeveloperConsoleView } from './features/developer/DeveloperConsoleView.jsx';
import { KitchenDashboardView } from './features/kitchen/KitchenDashboardView.jsx';
import { getDateOffset } from './utils/format.js';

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

  const [activePublicTab, setActivePublicTab] = useState('beranda');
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

  const openStaffAuthPage = (initialRole = ROLES.ADMIN, initialMode = 'login') => {
    setAuthPortalPreset({ initialRole, initialMode });
    navigateView('staff-login');
  };

  useEffect(() => {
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
    setActivePublicTab('booking');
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
          onProceedToBooking={() => setActivePublicTab('booking')}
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
          onOpenAdditionalTab={() => setActivePublicTab('additional')}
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
        onOpenCatalog={() => setActivePublicTab('paket')}
      />
    );
  };

  const renderMainView = () => {
    if (activeView === 'developer' && hasScope(SCOPES.DEV_THEME_TOKENS_EDIT)) {
      return <DeveloperConsoleView onBackToSite={() => navigateView('showcase')} />;
    }
    if (activeView === 'admin' && hasScope(SCOPES.ADMIN_ANALYTICS_VIEW)) {
      return <AdminDashboardView onSwitchToShowcase={() => navigateView('showcase')} />;
    }
    if (activeView === 'kitchen' && hasScope(SCOPES.KITCHEN_SHEET_VIEW)) {
      return <KitchenDashboardView onBackToSite={() => navigateView('showcase')} />;
    }
    if (activeView === 'client-portal') {
      return (
        <ClientPortalView
          preloadedOrder={portalOrder}
          onBackToShowcase={() => navigateView('showcase')}
          onReorderPackage={handleSelectPackageForBooking}
        />
      );
    }

    return (
      <main className="flex-1 min-h-0 overflow-hidden pb-16 md:pb-0">
        {renderPublicTab()}
      </main>
    );
  };

  if (activeView === 'staff-login') {
    return (
      <div className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-stone-800 font-sans selection:bg-amber-200 selection:text-emerald-950">
        <StaffAuthPage
          initialRole={authPortalPreset.initialRole}
          initialMode={authPortalPreset.initialMode}
          onBackToSite={() => navigateView('showcase')}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-6 right-6 z-50 bg-brand-dark text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-400/50 flex items-center gap-3 text-sm font-semibold animate-scale-in max-w-md"
          >
            <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${
        isPublicShowcase ? 'min-h-[100dvh] md:h-[100dvh] md:overflow-hidden' : 'min-h-screen'
      } flex flex-col overflow-x-clip bg-[#FAF8F5] text-stone-800 font-sans selection:bg-amber-200 selection:text-emerald-950`}
    >
      <Navbar
        activePublicTab={activePublicTab}
        onSelectPublicTab={setActivePublicTab}
        selectedStallCount={selectedStallCount}
        onOpenTeamAuth={openStaffAuthPage}
      />

      {renderMainView()}

      {isPublicShowcase && (
        <>
          {/* Compact 1-line Desktop Utility Bar (No Long Scrolling Footer) */}
          <footer className="no-print hidden md:flex shrink-0 h-10 bg-brand-dark text-emerald-200 border-t border-white/10 items-center">
            <div className="sc-container flex items-center justify-between gap-4 text-[11px]">
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-bold text-white shrink-0">
                  &copy; {new Date().getFullYear()} {config.brand?.name || 'SAJIAN CATERING'}
                </span>
                <span className="hidden lg:inline-flex items-center gap-1 text-emerald-200/80 truncate">
                  <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">{config.business?.serviceArea}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-200/90 shrink-0">
                  <Phone className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{config.business?.phoneDisplay}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => openStaffAuthPage(ROLES.ADMIN)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-amber-300 font-bold text-[11px] transition-all cursor-pointer shrink-0"
              >
                <Lock className="w-3 h-3" />
                <span>Portal Internal Tim</span>
              </button>
            </div>
          </footer>

          {/* Mobile 5-Tab Bottom App Bar */}
          <nav
            aria-label="Navigasi Bawah"
            className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-brand-dark/95 backdrop-blur-md border-t border-emerald-800/80 grid grid-cols-5 px-1 py-1.5 shadow-2xl"
          >
            {PUBLIC_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePublicTab === tab.id;
              const showBadge = (tab.id === 'additional' || tab.id === 'booking') && selectedStallCount > 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePublicTab(tab.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                    isActive ? 'text-amber-300 bg-white/10' : 'text-emerald-200/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-full px-0.5">{tab.shortLabel}</span>
                  {showBadge && (
                    <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-amber-400 text-emerald-950 text-[9px] font-black flex items-center justify-center">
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

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 md:bottom-14 right-6 z-50 bg-brand-dark text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-400/50 flex items-center gap-3 text-sm font-semibold animate-scale-in max-w-md"
        >
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {activeRole !== ROLES.CLIENT && activeView === 'showcase' && (
        <div className="no-print fixed bottom-20 md:bottom-14 left-5 z-40">
          <button
            type="button"
            onClick={() =>
              navigateView(
                activeRole === ROLES.KITCHEN ? 'kitchen' : activeRole === ROLES.ADMIN ? 'admin' : 'developer'
              )
            }
            className="px-4 py-2 rounded-full bg-brand-dark text-amber-300 border border-amber-400/50 text-xs font-extrabold shadow-xl cursor-pointer"
          >
            Kembali ke Dashboard {activeRole.toUpperCase()}
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
