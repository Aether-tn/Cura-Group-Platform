import { useCallback, useRef, useState } from 'react';
import { Leaf, Sparkles, Waves } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';
import type { WorkerDashboardCode } from '@/utils/workerDashboard';
import WorkerDashboardActivity from './WorkerDashboardActivity';
import WorkerDashboardBottomNav from './WorkerDashboardBottomNav';
import WorkerDashboardHeader from './WorkerDashboardHeader';
import WorkerDashboardMenu from './WorkerDashboardMenu';
import WorkerDashboardOverview from './WorkerDashboardOverview';
import WorkerInterventionWorkflow from './WorkerInterventionWorkflow';
import type { WorkerDashboardData } from '../workerDashboard.types';

const workerDashboards: Record<WorkerDashboardCode, WorkerDashboardData> = {
  GARDEN_WORKER: {
    className: 'garden',
    workerId: 'WRK-02',
    service: 'Jardinage',
    title: 'Entretien des espaces verts',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 10:00',
    image: '/jardinage-login.png',
    current: 'Taille des haies',
    tasks: [
      { title: 'Taille des haies', time: '09:00', status: 'En cours' },
      { title: 'Entretien du jardin', time: '11:30', status: 'À faire' },
      { title: 'Arrosage des espaces verts', time: '15:00', status: 'Terminée' },
    ],
  },
  POOL_WORKER: {
    className: 'pool',
    workerId: 'WRK-03',
    service: 'Piscine',
    title: 'Entretien piscine',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 14:00',
    image: '/piscine-login.jpg',
    current: 'Nettoyage du bassin',
    tasks: [
      { title: 'Nettoyage intérieur', time: '09:00', status: 'Terminée' },
      { title: 'Entretien piscine', time: '11:30', status: 'En cours' },
      { title: 'Inspection climatisation', time: '15:00', status: 'À faire' },
    ],
  },
  CLEANING_WORKER: {
    className: 'cleaning',
    workerId: 'WRK-04',
    service: 'Nettoyage',
    title: 'Nettoyage de la résidence',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 14:00',
    image: '/nettoyage-login.png',
    current: 'Nettoyage des vitres',
    tasks: [
      { title: 'Nettoyage des vitres', time: '09:00', status: 'Terminée' },
      { title: 'Nettoyage de la résidence', time: '11:30', status: 'En cours' },
      { title: 'Nettoyage des parties communes', time: '15:00', status: 'À faire' },
    ],
  },
};

const roleThemeClass: Record<string, string> = {
  garden: cn(
    '[--worker-accent:#1c7c49] [--worker-accent-dark:#145f38] [--worker-tint:#eaf6ed] [--worker-hero:#244b3e]',
    '[--worker-overlay-strong:rgb(5_26_23_/_86%)] [--worker-overlay-mid:rgb(5_26_23_/_61%)] [--worker-overlay-soft:rgb(5_26_23_/_8%)]',
    '[--worker-overlay-mobile-strong:rgb(5_26_23_/_80%)] [--worker-overlay-mobile-soft:rgb(5_26_23_/_37%)]'
  ),
  pool: cn(
    '[--worker-accent:#2183e8] [--worker-accent-dark:#0965c5] [--worker-tint:#eaf4ff] [--worker-hero:#123a5c]',
    '[--worker-overlay-strong:rgb(8_54_74_/_84%)] [--worker-overlay-mid:rgb(8_54_74_/_57%)] [--worker-overlay-soft:rgb(8_54_74_/_8%)]',
    '[--worker-overlay-mobile-strong:rgb(8_54_74_/_80%)] [--worker-overlay-mobile-soft:rgb(8_54_74_/_37%)]'
  ),
  cleaning: cn(
    '[--worker-accent:#66717a] [--worker-accent-dark:#4a555d] [--worker-tint:#eef1f3] [--worker-hero:#2f363b]',
    '[--worker-overlay-strong:rgb(20_27_37_/_87%)] [--worker-overlay-mid:rgb(20_27_37_/_60%)] [--worker-overlay-soft:rgb(20_27_37_/_8%)]',
    '[--worker-overlay-mobile-strong:rgb(20_27_37_/_80%)] [--worker-overlay-mobile-soft:rgb(20_27_37_/_37%)]'
  ),
};

function getWorkerDisplayName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Travailleur';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

export default function WorkerDashboard({ dashboardCode }: { dashboardCode: WorkerDashboardCode }) {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const [workflowStep, setWorkflowStep] = useState<number | null>(null);
  const workflowTriggerRef = useRef<HTMLButtonElement>(null);
  const closeWorkflow = useCallback(() => setWorkflowStep(null), []);
  const navigate = useNavigate();
  const dashboard = workerDashboards[dashboardCode];
  const date = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date());
  const ServiceIcon =
    dashboardCode === 'POOL_WORKER' ? Waves : dashboardCode === 'CLEANING_WORKER' ? Sparkles : Leaf;
  const initials = user?.email?.slice(0, 2).toLocaleUpperCase('fr-FR') || 'CU';
  const workerDisplayName = getWorkerDisplayName(user?.email);

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    }
  }

  function openWorkflow(step: number) {
    setIsMenuOpen(false);
    setWorkflowStep(step);
  }

  return (
    <div
      className={cn(
        'worker-dashboard',
        `worker-dashboard--${dashboard.className}`,
        isDarkMode && 'worker-dashboard--dark',
        'flex min-h-svh p-0 font-[Plus_Jakarta_Sans,sans-serif] text-[var(--worker-ink)]',
        '[--worker-ink:#17231f] [--worker-muted:#74817a] [--worker-line:#e9eeeb] [--worker-surface:#ffffff]',
        roleThemeClass[dashboard.className],
        'bg-[radial-gradient(ellipse_at_92%_0%,color-mix(in_srgb,var(--worker-tint)_75%,transparent),transparent_30rem),#f5f7f5]',
        'max-[899px]:block',
        'max-[540px]:bg-[radial-gradient(ellipse_at_100%_0%,color-mix(in_srgb,var(--worker-tint)_80%,transparent),transparent_20rem),#f5f7f5]',
        'dark:[--worker-ink:#edf2ef] dark:[--worker-muted:#a3afa8] dark:[--worker-line:#35423b] dark:[--worker-surface:#1d2822]',
        'dark:[--worker-tint:color-mix(in_srgb,var(--worker-accent)_18%,#1d2822)]',
        'dark:bg-[color-mix(in_srgb,var(--worker-hero)_42%,#101412)] dark:max-[540px]:bg-[color-mix(in_srgb,var(--worker-hero)_42%,#101412)]',
        'motion-reduce:[&_*]:![transition-duration:0.01ms] motion-reduce:[&_*]:![scroll-behavior:auto]',
        'motion-reduce:[&_*]:before:![transition-duration:0.01ms] motion-reduce:[&_*]:after:![transition-duration:0.01ms]'
      )}
      id="worker-dashboard"
    >
      <WorkerDashboardMenu
        email={user?.email}
        displayName={workerDisplayName}
        service={dashboard.service}
        workerId={dashboard.workerId}
        initials={initials}
        isDarkMode={isDarkMode}
        isOpen={isMenuOpen}
        onDarkModeToggle={() => toggleTheme()}
        onLogout={() => void handleLogout()}
        onClose={() => setIsMenuOpen(false)}
      />
      <div className="flex min-h-svh min-w-0 flex-1 flex-col p-0 max-[899px]:pb-[92px] max-[540px]:pb-[88px]">
        {workflowStep !== null && (
          <WorkerInterventionWorkflow
            step={workflowStep}
            onClose={closeWorkflow}
            onStepChange={setWorkflowStep}
            triggerRef={workflowTriggerRef}
          />
        )}
        <WorkerDashboardHeader
          service={dashboard.service}
          workerId={dashboard.workerId}
          isMenuOpen={isMenuOpen}
          onMenuToggle={() => setIsMenuOpen((open) => !open)}
        />

        <main className="mx-auto grid w-[min(100%,1120px)] grid-cols-12 gap-[22px] px-6 pt-[34px] pb-12 max-[899px]:grid-cols-1 max-[899px]:gap-[13px] max-[899px]:px-5 max-[899px]:pt-[18px] max-[899px]:pb-6 max-[540px]:gap-[9px] max-[540px]:px-[14px] max-[540px]:pt-[14px] max-[540px]:pb-[18px] max-[360px]:!px-3">
          <WorkerDashboardOverview
            dashboard={dashboard}
            displayName={workerDisplayName}
            date={date}
            ServiceIcon={ServiceIcon}
          />
          <WorkerDashboardActivity dashboard={dashboard} ServiceIcon={ServiceIcon} />
        </main>

        <WorkerDashboardBottomNav
          triggerRef={workflowTriggerRef}
          workflowOpen={workflowStep !== null}
          onOpenWorkflow={openWorkflow}
        />
      </div>
    </div>
  );
}
