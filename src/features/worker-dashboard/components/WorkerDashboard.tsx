import { useCallback, useRef, useState } from 'react';
import { Leaf, Sparkles, Waves } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import type { WorkerDashboardCode } from '@/utils/workerDashboard';
import WorkerDashboardActivity from './WorkerDashboardActivity';
import WorkerDashboardBottomNav from './WorkerDashboardBottomNav';
import WorkerDashboardHeader from './WorkerDashboardHeader';
import WorkerDashboardMenu from './WorkerDashboardMenu';
import WorkerDashboardOverview from './WorkerDashboardOverview';
import WorkerInterventionWorkflow from './WorkerInterventionWorkflow';
import type { WorkerDashboardData } from '../workerDashboard.types';
import '@/styles/legacy/worker-dashboard.css';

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
  const [isDarkMode, setIsDarkMode] = useState(false);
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
      className={`worker-dashboard worker-dashboard--${dashboard.className}${isDarkMode ? ' worker-dashboard--dark' : ''}`}
      id="worker-dashboard"
    >
      <div className="worker-dashboard__shell">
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
        {isMenuOpen && (
          <WorkerDashboardMenu
            email={user?.email}
            service={dashboard.service}
            workerId={dashboard.workerId}
            initials={initials}
            isDarkMode={isDarkMode}
            onDarkModeToggle={() => setIsDarkMode((dark) => !dark)}
            onLogout={() => void handleLogout()}
            onClose={() => setIsMenuOpen(false)}
          />
        )}

        <main className="worker-dashboard__content">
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
