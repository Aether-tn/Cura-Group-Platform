import { NavLink } from 'react-router-dom';
import { Home, Users, FileText, ClipboardList, UserCircle, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const NavigationMenu = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER' || isAdmin;

  return (
    <nav className="space-y-1">
      <NavLink
        to="/dashboard"
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
      >
        <Home size={18} />
        Dashboard
      </NavLink>

      <NavLink
        to="/clients"
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
      >
        <Users size={18} />
        Clients
      </NavLink>

      {isManager && (
        <NavLink
          to="/contrats"
          className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
        >
          <FileText size={18} />
          Contrats
        </NavLink>
      )}

      <NavLink
        to="/interventions"
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
      >
        <ClipboardList size={18} />
        Interventions
      </NavLink>

      <div className="border-t my-2" />

      <NavLink
        to="/profile"
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
      >
        <UserCircle size={18} />
        Profil
      </NavLink>

      {isAdmin && (
        <NavLink
          to="/settings"
          className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
        >
          <Settings size={18} />
          Paramètres
        </NavLink>
      )}

      <button
        onClick={logout}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-destructive/10 text-destructive transition-colors w-full"
      >
        <LogOut size={18} />
        Déconnexion
      </button>
    </nav>
  );
};
