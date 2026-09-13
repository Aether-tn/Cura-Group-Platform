import { Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  User,
  Home,
  Users,
  Building2,
  Wrench,
  Receipt,
  Briefcase,
  Package,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { LanguageSwitcher } from './LanguageSwitcher';

const navItems = [
  { labelKey: 'identity.dashboard.title', icon: Home, href: '/dashboard' },
  { labelKey: 'parties.list.title', icon: Users, href: '/parties' },
  { labelKey: 'properties.list.title', icon: Building2, href: '/properties' },
  { labelKey: 'services.list.title', icon: Wrench, href: '/services' },
  { labelKey: 'commercial.list.title', icon: Briefcase, href: '/commercial' },
  { labelKey: 'workManagement.list.title', icon: Wrench, href: '/work-orders' },
  { labelKey: 'financial.list.title', icon: Receipt, href: '/invoices' },
  { labelKey: 'assets.list.title', icon: Package, href: '/assets' },
];

const Layout = () => {
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-primary">AGI</h1>
          <p className="text-xs text-muted-foreground">Gestion Immobilière</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
            >
              <item.icon className="h-4 w-4" />
              <span className="text-sm">{t(item.labelKey)}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.workerType?.label ?? ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-md hover:bg-destructive/10 text-destructive transition-colors mt-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">{t('common.logout', 'Déconnexion')}</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('common.appName')}</h2>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </header>
        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
