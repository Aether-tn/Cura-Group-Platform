import { useEffect, useState } from 'react';
import { DocumentIcon, HomeIcon, PlusIcon, TeamIcon, EquipmentIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';

function useIsManagerMobile() {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== 'undefined' && window.matchMedia?.('(max-width: 760px)').matches === true
  );

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(max-width: 760px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isMobile;
}

const navItemClass =
  'flex min-h-[46px] min-w-0 flex-col items-center justify-center gap-1 overflow-hidden px-0.5 text-center text-[9px] no-underline';

export default function ManagerDashboardBottomNav({
  onCreateOrder,
  onNavigate,
  activeSection,
}: {
  onCreateOrder: () => void;
  onNavigate: () => void;
  activeSection:
    | 'overview'
    | 'interventions'
    | 'archives'
    | 'assets'
    | 'properties'
    | 'contracts'
    | 'parties'
    | 'users'
    | 'account';
}) {
  const isMobile = useIsManagerMobile();

  return (
    <nav
      hidden={!isMobile}
      className="manager-dashboard__bottom-nav fixed right-0 bottom-[max(12px,env(safe-area-inset-bottom))] left-0 z-20 mx-auto hidden w-[min(calc(100%-24px),600px)] grid-cols-5 items-center rounded-3xl border border-[#e5e5e5] bg-white/96 px-3.5 py-[9px] shadow-[0_-7px_26px_rgb(17_17_17_/_8%)] backdrop-blur-[14px] dark:border-[#2e2e2e] dark:bg-[#1a1a1a]/96 max-[760px]:grid"
      aria-label="Navigation du manager"
    >
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(navItemClass, activeSection === 'overview' && 'bg-muted text-foreground'),
        })}
        to="/manager/dashboard"
        onClick={onNavigate}
      >
        <HomeIcon size={18} aria-hidden="true" />
        <span>Accueil</span>
      </Link>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(
            navItemClass,
            activeSection === 'interventions' && 'bg-muted text-foreground'
          ),
        })}
        to="/manager/dashboard/interventions"
        onClick={onNavigate}
      >
        <DocumentIcon size={18} aria-hidden="true" />
        <span>Interv.</span>
      </Link>
      <Button
        variant="primary"
        size="icon"
        className="manager-dashboard__bottom-add -mt-[25px] h-[54px] w-[54px] justify-self-center rounded-full border-[5px] border-white dark:border-[#1a1a1a]"
        type="button"
        aria-label="Créer un ordre de travail"
        onClick={onCreateOrder}
      >
        <PlusIcon size={21} aria-hidden="true" />
      </Button>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(navItemClass, activeSection === 'assets' && 'bg-muted text-foreground'),
        })}
        to="/manager/dashboard/assets"
        onClick={onNavigate}
      >
        <EquipmentIcon size={18} aria-hidden="true" />
        <span>Équip.</span>
      </Link>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(navItemClass, activeSection === 'users' && 'bg-muted text-foreground'),
        })}
        to="/manager/dashboard/users"
        onClick={onNavigate}
      >
        <TeamIcon size={18} aria-hidden="true" />
        <span className="max-w-full truncate">Utilisateurs</span>
      </Link>
    </nav>
  );
}
