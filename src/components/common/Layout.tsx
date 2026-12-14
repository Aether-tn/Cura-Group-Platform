import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  Building2,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
import { LanguageSwitcher } from './LanguageSwitcher';

const navItems = [
  { labelKey: 'identity.dashboard.title', icon: Home, href: '/dashboard' },
  { labelKey: 'parties.list.title', icon: Users, href: '/parties' },
  { labelKey: 'properties.list.title', icon: Building2, href: '/properties' },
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
    location.pathname === '/dashboard' || location.pathname.startsWith('/dashboard/users/');
  const isAdminDashboard =
    isAdminDashboardRoute && (user?.workerType?.code ?? workerTypeCode) === 'ADMINISTRATOR';
  const isFieldWorkerDashboard =
    location.pathname === '/dashboard' &&
    Boolean(getWorkerDashboardCode(user?.workerType?.code ?? workerTypeCode, serviceCodes));

  useEffect(() => {
    if (isMobileNavOpen) {
      mobileCloseButtonRef.current?.focus();
      wasMobileNavOpen.current = true;
    } else if (wasMobileNavOpen.current) {
      mobileMenuButtonRef.current?.focus();
      wasMobileNavOpen.current = false;
    }
  }, [isMobileNavOpen]);

  if (isFieldWorkerDashboard || isAdminDashboard) {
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
        <button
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
            <img className="h-10 w-10 object-contain" src="/cura-mark.png" alt="" />
            <span className={`grid leading-tight ${isDesktopNavCollapsed ? 'md:hidden' : ''}`}>
              <span className="text-sm font-semibold tracking-[0.18em]">CURA</span>
              <span className="text-[0.65rem] tracking-[0.2em] text-muted-foreground">
                {t('common.group')}
              </span>
            </span>
          </Link>
          <button
            ref={mobileCloseButtonRef}
            className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
            type="button"
            aria-label={t('common.closeNavigation')}
            onClick={() => setIsMobileNavOpen(false)}
          >
            <X aria-hidden="true" size={19} />
          </button>
          <button
            className="hidden h-10 w-10 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:grid"
            type="button"
            aria-label={t(
              isDesktopNavCollapsed ? 'common.expandSidebar' : 'common.collapseSidebar'
            )}
            aria-expanded={!isDesktopNavCollapsed}
            onClick={() => setIsDesktopNavCollapsed((collapsed) => !collapsed)}
          >
            {isDesktopNavCollapsed ? (
              <PanelLeftOpen aria-hidden="true" size={19} />
            ) : (
              <PanelLeftClose aria-hidden="true" size={19} />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label={t('common.navigation')}>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/dashboard'}
              title={isDesktopNavCollapsed ? t(item.labelKey) : undefined}
              onClick={() => setIsMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''
                } ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`
              }
            >
              <item.icon aria-hidden="true" size={18} />
              <span className={isDesktopNavCollapsed ? 'md:sr-only' : ''}>{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <Link
            className={`mb-2 flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''
            }`}
            title={isDesktopNavCollapsed ? user?.email : undefined}
            to="/profile"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <User aria-hidden="true" size={18} />
            <span
              className={`min-w-0 flex-1 truncate ${isDesktopNavCollapsed ? 'md:sr-only' : ''}`}
            >
              {user?.email}
            </span>
          </Link>
          <button
            className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              isDesktopNavCollapsed ? 'md:justify-center md:px-0' : ''
            }`}
            title={isDesktopNavCollapsed ? t('common.logout') : undefined}
            type="button"
            onClick={() => void handleLogout()}
          >
            <LogOut aria-hidden="true" size={18} />
            <span className={isDesktopNavCollapsed ? 'md:sr-only' : ''}>{t('common.logout')}</span>
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              ref={mobileMenuButtonRef}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-md text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
              type="button"
              aria-label={t('common.openNavigation')}
              aria-controls="app-navigation"
              aria-expanded={isMobileNavOpen}
              onClick={() => setIsMobileNavOpen(true)}
            >
              <Menu aria-hidden="true" size={20} />
            </button>
            <h1 className="truncate text-base font-semibold sm:text-lg">
              {t(currentNavItem?.labelKey ?? 'common.appName')}
            </h1>
          </div>
          <LanguageSwitcher />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
