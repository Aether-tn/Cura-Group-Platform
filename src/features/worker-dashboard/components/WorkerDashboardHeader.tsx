import { NotificationIcon, MenuIcon, CloseIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';

export default function WorkerDashboardHeader({
  title,
  service,
  workerId,
  isMenuOpen,
  onMenuToggle,
}: {
  title: string;
  service: string;
  workerId: string;
  isMenuOpen: boolean;
  onMenuToggle: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b border-[var(--worker-line)] bg-[color-mix(in_srgb,var(--worker-surface)_94%,transparent)] px-6 py-2.5 backdrop-blur-[12px] max-[899px]:px-5 max-[899px]:py-2 max-[540px]:min-h-14 max-[540px]:gap-2.5 max-[540px]:px-[14px] max-[360px]:!px-3">
      <div className="flex shrink-0 items-center gap-2.5 text-[var(--worker-ink)] max-[540px]:gap-[9px]">
        <Button
          variant="icon" className="hidden max-[899px]:grid max-[540px]:h-9 max-[540px]:w-9"
          type="button"
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
          aria-controls="worker-menu"
          onClick={onMenuToggle}
        >
          {isMenuOpen ? <CloseIcon size={20} aria-hidden="true" /> : <MenuIcon size={20} aria-hidden="true" />}
        </Button>
        <Link
          to="/worker/dashboard"
          aria-label="CURA Groupe, accueil"
          className="hidden items-center text-inherit no-underline max-[899px]:flex"
        >
          <span className="grid gap-0.5">
            <strong className="text-[15px] leading-none tracking-[0.16em] max-[540px]:text-[13px]">
              CURA
            </strong>
            <small className="text-[9px] tracking-[0.14em] text-[var(--worker-muted)] uppercase">
              {service}
            </small>
          </span>
        </Link>
        <h1 className="m-0 block text-[17px] font-bold max-[899px]:hidden">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-3 max-[540px]:gap-2">
        <span className="rounded-full border border-[var(--worker-line)] bg-[var(--worker-surface)] px-2.5 py-[7px] text-[11px] font-bold text-[#65726b] max-[540px]:px-2 max-[540px]:py-1.5 max-[540px]:text-[10px] dark:bg-[#1d2822] dark:text-[var(--worker-ink)]">
          {workerId}
        </span>
        <ThemeToggle compact />
        <Button
          type="button"
          variant="icon" className="relative max-[540px]:h-9 max-[540px]:w-9"
          aria-label="Notifications"
        >
          <NotificationIcon size={17} aria-hidden="true" />
          <span className="absolute top-2 right-2 h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#e0a030]" />
        </Button>
      </div>
    </header>
  );
}
