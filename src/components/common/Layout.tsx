import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { HomeIcon, LogoutIcon, MenuIcon, PanelCloseIcon, PanelOpenIcon, UserIcon, TeamIcon, CloseIcon, PropertyIcon } from '@/components/ui/icons';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
import { workerPaths } from '@/features/worker-dashboard';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { publicAsset } from '@/lib/publicAsset';

const navItems = [
  { labelKey: 'identity.dashboard.title', icon: HomeIcon, href: '/dashboard' },
  { labelKey: 'parties.list.title', icon: TeamIcon, href: '/parties' },
  { labelKey: 'properties.list.title', icon: PropertyIcon, href: '/properties' },
];

const Layout = () => {
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const serviceCodes = useAuthStore((state) => state.serviceCodes);
  const logout = useAuthStore((state) => state.logout);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isDesktopNavCollapsed, setIsDesktopNavCollapsed] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const wasMobileNavOpen = useRef(false);

  const currentNavItem = navItems.find(
    ({ href }) => location.pathname === href || location.pathname.startsWith(`${href}/`)
  );
  const isAdminDashboardRoute =
    location.pathname === '/dashboard' ||
    location.pathname.startsWith('/dashboard/users') ||
    location.pathname.startsWith('/dashboard/access') ||
    location.pathname.startsWith('/dashboard/settings');
  const isAdminDashboard =
    isAdminDashboardRoute && (user?.workerType?.code ?? workerTypeCode) === 'ADMINISTRATOR';
  const isFieldWorker = Boolean(
    getWorkerDashboardCode(user?.workerType?.code ?? workerTypeCode, serviceCodes)
  );
  const isFieldWorkerDashboard = location.pathname === '/dashboard' && isFieldWorker;
  const roleCode = user?.workerType?.code ?? workerTypeCode;
  const isManager = roleCode === 'PROPERTY_MANAGER';
  const isAdmin = roleCode === 'ADMINISTRATOR';

  useEffect(() => {
    if (isMobileNavOpen) {
      mobileCloseButtonRef.current?.focus();
      wasMobileNavOpen.current = true;
    } else if (wasMobileNavOpen.current) {
      mobileMenuButtonRef.current?.focus();
      wasMobileNavOpen.current = false;
    }
  }, [isMobileNavOpen]);

  if (isFieldWorker) {
    if (location.pathname === '/dashboard' || location.pathname.startsWith('/dashboard/')) {
      return <Navigate to={workerPaths.home} replace />;
    }
    if (location.pathname === '/profile') {
      return <Navigate to={workerPaths.account} replace />;
    }
    if (location.pathname === '/properties' || location.pathname.startsWith('/properties/')) {
      return <Navigate to={workerPaths.properties} replace />;
    }
    if (location.pathname === '/services' || location.pathname.startsWith('/services/')) {
      return <Navigate to={workerPaths.service} replace />;
    }
  }

  if (isManager) {
    if (location.pathname === '/properties' || location.pathname.startsWith('/properties/')) {
      return <Navigate to="/manager/dashboard/properties" replace />;
    }
    if (location.pathname === '/parties' || location.pathname.startsWith('/parties/')) {
      return <Navigate to="/manager/dashboard/parties" replace />;
    }
    return <Outlet />;
  }

  if (isFieldWorkerDashboard || isAdminDashboard) {
    return <Outlet />;
  }

  if (!isAdmin) {
    return <Outlet />;
  }

  const handleNavigationKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isMobileNavOpen) return;

    if (event.key === 'Escape') {
      setIsMobileNavOpen(false);
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = navigationRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled)'
    );
    const firstElement = focusableElements?.item(0);
    const lastElement = focusableElements?.item((focusableElements.length ?? 1) - 1);

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement?.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement?.focus();
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="theme-jardin min-h-screen bg-background text-foreground md:flex">
      {isMobileNavOpen && (
        <Button
          variant="plain"
          className="fixed inset-0 z-30 cursor-default bg-foreground/30 md:hidden"
          type="button"
          aria-label={t('common.closeNavigation')}
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      <aside
        ref={navigationRef}
        id="app-navigation"
        role={isMobileNavOpen ? 'dialog' : undefined}
        aria-modal={isMobileNavOpen}
        aria-label={isMobileNavOpen ? t('common.navigation') : undefined}
        onKeyDown={handleNavigationKeyDown}
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 shrink-0 flex-col border-r border-border bg-card transition-all duration-200 md:sticky md:top-0 md:z-auto md:translate-x-0 ${
          isMobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopNavCollapsed ? 'md:w-20' : 'md:w-72'}`}
      >
        <div className="flex min-h-20 items-center justify-between border-b border-border px-5">
          <Link
            className={`flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${
              isDesktopNavCollapsed ? 'md:justify-center' : ''
            }`}
            to="/dashboard"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <img className="h-10 w-10 object-contain" src={publicAsset('cura-mark.png')} alt="" />
            <span className={`grid leading-tight ${isDesktopNavCollapsed ? 'md:hidden' : ''}`}>
              <span className="text-sm font-semibold tracking-[0.18em]">CURA</span>
              <span className="text-[0.65rem] tracking-[0.2em] text-muted-foreground">
                {t('common.group')}
              </span>
            </span>
          </Link>
          <Button
            ref={mobileCloseButtonRef}
            variant="icon" className="md:hidden"
            type="button"
            aria-label={t('common.closeNavigation')}
            onClick={() => setIsMobileNavOpen(false)}
          >
            <CloseIcon aria-hidden="true" size={19} />
          </Button>
          <Button
            variant="icon" className="hidden md:grid"
            type="button"
            aria-label={t(
              isDesktopNavCollapsed ? 'common.expandSidebar' : 'common.collapseSidebar'
            )}
            aria-expanded={!isDesktopNavCollapsed}
            onClick={() => setIsDesktopNavCollapsed((collapsed) => !collapsed)}
          >
            {isDesktopNavCollapsed ? (
              <PanelOpenIcon aria-hidden="true" size={19} />
            ) : (
              <PanelCloseIcon aria-hidden="true" size={19} />
            )}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label={t('common.navigation')}>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/dashboard'}
              title={isDesktopNavCollapsed ? t(item.labelKey) : undefined}
              onClick={() => setIsMobileNavOpen(false)}
              className={buttonVariants({
                variant: 'nav',
                className: `no-underline ${isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''}`,
              })}
            >
              <item.icon aria-hidden="true" size={18} />
              <span className={isDesktopNavCollapsed ? 'md:sr-only' : ''}>{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <Link
            className={buttonVariants({
              variant: 'nav',
              className: `mb-2 no-underline ${isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''}`,
            })}
            title={isDesktopNavCollapsed ? user?.email : undefined}
            to="/profile"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <UserIcon aria-hidden="true" size={18} />
            <span
              className={`min-w-0 flex-1 truncate ${isDesktopNavCollapsed ? 'md:sr-only' : ''}`}
            >
              {user?.email}
            </span>
          </Link>
          <Button
            variant="nav"
            className={`text-destructive ${
              isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''
            }`}
            title={isDesktopNavCollapsed ? t('common.logout') : undefined}
            type="button"
            onClick={() => void handleLogout()}
          >
            <LogoutIcon aria-hidden="true" size={18} />
            <span className={isDesktopNavCollapsed ? 'md:sr-only' : ''}>{t('common.logout')}</span>
          </Button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              ref={mobileMenuButtonRef}
              variant="icon" className="md:hidden"
              type="button"
              aria-label={t('common.openNavigation')}
              aria-controls="app-navigation"
              aria-expanded={isMobileNavOpen}
              onClick={() => setIsMobileNavOpen(true)}
            >
              <MenuIcon aria-hidden="true" size={20} />
            </Button>
            <h1 className="truncate text-base font-semibold sm:text-lg">
              {t(currentNavItem?.labelKey ?? 'common.appName')}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <LanguageSwitcher />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
