import { useCallback, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CleaningIcon, PoolIcon, GardenIcon } from '@/components/ui/icons';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';
import { getWorkerDashboardCode, type WorkerDashboardCode } from '@/utils/workerDashboard';
import { workOrdersApi, type WorkOrderIssueSeverity } from '@/services/workOrders.api';
import WorkerAccountSection from './components/WorkerAccountSection';
import WorkerDashboardActivity from './components/WorkerDashboardActivity';
import WorkerDashboardBottomNav from './components/WorkerDashboardBottomNav';
import WorkerDashboardHeader from './components/WorkerDashboardHeader';
import WorkerDashboardMenu from './components/WorkerDashboardMenu';
import WorkerDashboardOverview from './components/WorkerDashboardOverview';
import WorkerInterventionListSection from './components/WorkerInterventionListSection';
import WorkerInterventionWorkflow from './components/WorkerInterventionWorkflow';
import WorkerIssuesSection from './components/WorkerIssuesSection';
import WorkerPropertiesSection from './components/WorkerPropertiesSection';
import WorkerServiceSection from './components/WorkerServiceSection';
import { workerDashboardThemes } from './workerDashboard.config';
import type { WorkerDashboardView } from './workerDashboard.types';
import {
  currentTaskLabel,
  dayCounts,
  formatInterventionTime,
  getErrorMessage,
  interventionsForDay,
  loadWorkerInterventions,
  pickCurrentIntervention,
  statusLabel,
  toActivityItems,
  toPlanningItems,
} from './workerInterventions';
import { getWorkerSection, workerPaths, workerSectionTitles } from './workerPaths';

const roleThemeClass: Record<string, string> = {
  garden: cn(
    '[--worker-accent:#12614f] [--worker-accent-dark:#0f4b3b] [--worker-tint:#d4e3df] [--worker-hero:#0a2e1f]',
    '[--worker-overlay-strong:rgb(5_26_23_/_86%)] [--worker-overlay-mid:rgb(5_26_23_/_61%)] [--worker-overlay-soft:rgb(5_26_23_/_8%)]',
    '[--worker-overlay-mobile-strong:rgb(5_26_23_/_80%)] [--worker-overlay-mobile-soft:rgb(5_26_23_/_37%)]'
  ),
  pool: cn(
    '[--worker-accent:#1f70db] [--worker-accent-dark:#0e539d] [--worker-tint:#d4e5f9] [--worker-hero:#0c355e]',
    '[--worker-overlay-strong:rgb(8_54_74_/_84%)] [--worker-overlay-mid:rgb(8_54_74_/_57%)] [--worker-overlay-soft:rgb(8_54_74_/_8%)]',
    '[--worker-overlay-mobile-strong:rgb(8_54_74_/_80%)] [--worker-overlay-mobile-soft:rgb(8_54_74_/_37%)]'
  ),
  cleaning: cn(
    '[--worker-accent:#495464] [--worker-accent-dark:#3a3f4a] [--worker-tint:#dee0e3] [--worker-hero:#222a2f]',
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

export default function WorkerDashboardPage() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const serviceCodes = useAuthStore((state) => state.serviceCodes);
  const logout = useAuthStore((state) => state.logout);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const [workflowStep, setWorkflowStep] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const workflowTriggerRef = useRef<HTMLButtonElement>(null);
  const closeWorkflow = useCallback(() => setWorkflowStep(null), []);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const dashboardCode = getWorkerDashboardCode(user?.workerType?.code ?? workerTypeCode, serviceCodes);
  const theme = workerDashboardThemes[dashboardCode ?? 'GARDEN_WORKER'];
  const section = getWorkerSection(pathname);
  const date = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date());
  const ServiceIcon =
    dashboardCode === 'POOL_WORKER'
      ? PoolIcon
      : dashboardCode === 'CLEANING_WORKER'
        ? CleaningIcon
        : GardenIcon;
  const initials = user?.email?.slice(0, 2).toLocaleUpperCase('fr-FR') || 'CU';
  const workerDisplayName = getWorkerDisplayName(user?.email);
  const queryKey = ['worker-interventions', user?.id, dashboardCode] as const;

  const interventionsQuery = useQuery({
    queryKey,
    queryFn: () => loadWorkerInterventions(user!.id, theme),
    enabled: Boolean(user?.id && dashboardCode),
  });

  const interventions = useMemo(
    () => interventionsQuery.data ?? [],
    [interventionsQuery.data]
  );
  const current =
    interventions.find((intervention) => intervention.id === selectedId) ??
    pickCurrentIntervention(interventions);
  const dayInterventions = interventionsForDay(interventions, showAll);
  const counts = dayCounts(interventions);
  const completedSteps = current?.tasks.filter((task) => task.status === 'COMPLETED').length ?? 0;
  const totalSteps = current?.tasks.filter((task) => task.status !== 'CANCELLED').length ?? 0;

  const dashboard: WorkerDashboardView = useMemo(
    () => ({
      className: theme.className,
      service: theme.service,
      image: theme.image,
      title: current?.title ?? theme.fallbackTitle,
      address:
        current?.propertyName ?? (interventionsQuery.isLoading ? 'Chargement…' : 'Aucun bien assigné'),
      time: current
        ? formatInterventionTime(current.scheduledStartAt, current.scheduledEndAt)
        : interventionsQuery.isLoading
          ? 'Chargement…'
          : 'Aucune intervention prévue',
      currentTask: currentTaskLabel(current),
      completedSteps,
      totalSteps,
      statusLabel: current ? statusLabel(current.status) : 'En attente',
      availability: current?.status === 'IN_PROGRESS' ? 'En intervention' : 'Disponible',
      todoCount: counts.todoCount,
      inProgressCount: counts.inProgressCount,
      doneCount: counts.doneCount,
      planning: toPlanningItems(dayInterventions),
      activity: toActivityItems(interventions),
      loading: interventionsQuery.isLoading,
      error: interventionsQuery.error ? getErrorMessage(interventionsQuery.error) : null,
      hasCurrent: Boolean(current && current.status !== 'COMPLETED'),
    }),
    [
      theme,
      current,
      interventionsQuery.isLoading,
      interventionsQuery.error,
      completedSteps,
      totalSteps,
      counts,
      dayInterventions,
      interventions,
    ]
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey });

  const actionMutation = useMutation({
    mutationFn: async (action: () => Promise<void>) => {
      await action();
    },
    onSuccess: () => refresh(),
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (!dashboardCode) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    }
  }

  function openWorkflow(step: number, interventionId?: string) {
    const targetId = interventionId ?? current?.id;
    if (!targetId) {
      toast.info('Aucune intervention à ouvrir.');
      return;
    }
    setSelectedId(targetId);
    setIsMenuOpen(false);
    setWorkflowStep(step);
  }

  async function runAction(action: () => Promise<void>) {
    await actionMutation.mutateAsync(action);
  }

  const activeCode: WorkerDashboardCode = dashboardCode;

  return (
    <div
      className={cn(
        'worker-dashboard',
        `worker-dashboard--${theme.className}`,
        isDarkMode && 'worker-dashboard--dark',
        'flex min-h-svh p-0 font-[Plus_Jakarta_Sans,sans-serif] text-[var(--worker-ink)]',
        '[--worker-ink:#0a2e1f] [--worker-muted:#5f6b66] [--worker-line:#e3e2dc] [--worker-surface:#ffffff]',
        roleThemeClass[theme.className],
        'bg-[radial-gradient(ellipse_at_92%_0%,color-mix(in_srgb,var(--worker-tint)_75%,transparent),transparent_30rem),#f4f3ee]',
        'max-[899px]:block',
        'max-[540px]:bg-[radial-gradient(ellipse_at_100%_0%,color-mix(in_srgb,var(--worker-tint)_80%,transparent),transparent_20rem),#f4f3ee]',
        'dark:[--worker-ink:#edf2ef] dark:[--worker-muted:#a3afa8] dark:[--worker-line:#35423b] dark:[--worker-surface:#1d2822]',
        'dark:[--worker-tint:color-mix(in_srgb,var(--worker-accent)_18%,#1d2822)]',
        'dark:bg-[color-mix(in_srgb,var(--worker-hero)_42%,#101412)] dark:max-[540px]:bg-[color-mix(in_srgb,var(--worker-hero)_42%,#101412)]',
        'motion-reduce:[&_*]:![transition-duration:0.01ms] motion-reduce:[&_*]:![scroll-behavior:auto]',
        'motion-reduce:[&_*]:before:![transition-duration:0.01ms] motion-reduce:[&_*]:after:![transition-duration:0.01ms]'
      )}
      id="worker-dashboard"
      data-worker-code={activeCode}
    >
      <WorkerDashboardMenu
        email={user?.email}
        displayName={workerDisplayName}
        service={theme.service}
        workerId={theme.service}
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
            intervention={current}
            busy={actionMutation.isPending}
            onClose={closeWorkflow}
            onStepChange={setWorkflowStep}
            triggerRef={workflowTriggerRef}
            onStart={() =>
              runAction(async () => {
                if (!current) return;
                await workOrdersApi.start(current.id);
                toast.success('Intervention démarrée.');
              })
            }
            onToggleTask={(taskId, completed) =>
              runAction(async () => {
                if (!current) return;
                if (current.status === 'OPEN') await workOrdersApi.start(current.id);
                await workOrdersApi.updateTask(current.id, taskId, {
                  status: completed ? 'COMPLETED' : 'TODO',
                });
              })
            }
            onAddEvidence={(url, taskId) =>
              runAction(async () => {
                if (!current) return;
                if (!/^https:\/\//i.test(url)) {
                  throw new Error('Le lien de la preuve doit commencer par https://.');
                }
                await workOrdersApi.createEvidence(current.id, {
                  url,
                  ...(taskId ? { taskId } : {}),
                });
                toast.success('Preuve ajoutée.');
              })
            }
            onComplete={() =>
              runAction(async () => {
                if (!current) return;
                await workOrdersApi.complete(current.id);
                toast.success('Intervention terminée.');
              })
            }
            onReportIssue={(input: {
              title: string;
              description: string;
              severity: WorkOrderIssueSeverity;
            }) =>
              runAction(async () => {
                if (!current) return;
                await workOrdersApi.createIssue(current.id, input);
                toast.success('Problème signalé.');
              })
            }
          />
        )}
        <WorkerDashboardHeader
          title={workerSectionTitles[section]}
          service={theme.service}
          workerId={theme.service}
          isMenuOpen={isMenuOpen}
          onMenuToggle={() => setIsMenuOpen((open) => !open)}
        />

        <main className="mx-auto grid w-[min(100%,1120px)] grid-cols-12 gap-[22px] px-6 pt-[34px] pb-12 max-[899px]:grid-cols-1 max-[899px]:gap-[13px] max-[899px]:px-5 max-[899px]:pt-[18px] max-[899px]:pb-6 max-[540px]:gap-[9px] max-[540px]:px-[14px] max-[540px]:pt-[14px] max-[540px]:pb-[18px] max-[360px]:!px-3">
          {section === 'home' && (
            <>
              <WorkerDashboardOverview
                dashboard={dashboard}
                displayName={workerDisplayName}
                date={date}
                ServiceIcon={ServiceIcon}
                onContinue={() => openWorkflow(current?.status === 'OPEN' ? 0 : 1)}
              />
              <WorkerDashboardActivity
                dashboard={dashboard}
                ServiceIcon={ServiceIcon}
                showAll={showAll}
                onShowAll={() => {
                  setShowAll(true);
                  navigate(workerPaths.planning);
                }}
                onSelectIntervention={(id) => openWorkflow(1, id)}
                onReportIssue={() => navigate(workerPaths.issues)}
                onAddEvidence={() => openWorkflow(2)}
              />
            </>
          )}
          {section === 'interventions' && (
            <WorkerInterventionListSection
              eyebrow="Votre travail"
              title="Interventions"
              interventions={interventions.filter((intervention) => intervention.status !== 'COMPLETED')}
              loading={dashboard.loading}
              emptyLabel="Aucune intervention ouverte n’est assignée."
              onOpen={(id) => openWorkflow(0, id)}
            />
          )}
          {section === 'planning' && (
            <WorkerInterventionListSection
              eyebrow="Votre planning"
              title="Planning"
              interventions={interventionsForDay(interventions, false)}
              loading={dashboard.loading}
              emptyLabel="Aucune intervention n’est prévue aujourd’hui."
              onOpen={(id) => openWorkflow(1, id)}
            />
          )}
          {section === 'properties' && (
            <WorkerPropertiesSection interventions={interventions} loading={dashboard.loading} />
          )}
          {section === 'service' && (
            <WorkerServiceSection
              service={theme.service}
              interventions={interventions}
              loading={dashboard.loading}
            />
          )}
          {section === 'issues' && (
            <WorkerIssuesSection
              interventions={interventions}
              loading={dashboard.loading}
              busy={actionMutation.isPending}
              onCreate={(draft) =>
                runAction(async () => {
                  await workOrdersApi.createIssue(draft.workOrderId, {
                    title: draft.title,
                    ...(draft.description ? { description: draft.description } : {}),
                    ...(draft.taskId ? { taskId: draft.taskId } : {}),
                    severity: draft.severity,
                  });
                  toast.success('Problème signalé.');
                })
              }
              onUpdate={(workOrderId, issueId, input) =>
                runAction(async () => {
                  await workOrdersApi.updateIssue(workOrderId, issueId, {
                    title: input.title,
                    description: input.description || null,
                    status: input.status,
                    severity: input.severity,
                  });
                  toast.success('Problème mis à jour.');
                })
              }
              onDelete={(workOrderId, issueId) =>
                runAction(async () => {
                  await workOrdersApi.deleteIssue(workOrderId, issueId);
                  toast.success('Problème supprimé.');
                })
              }
            />
          )}
          {section === 'history' && (
            <WorkerInterventionListSection
              eyebrow="Suivi"
              title="Historique"
              interventions={interventions.filter((intervention) => intervention.status === 'COMPLETED')}
              loading={dashboard.loading}
              emptyLabel="Aucune intervention terminée."
              onOpen={(id) => openWorkflow(4, id)}
            />
          )}
          {section === 'account' && (
            <WorkerAccountSection user={user} displayName={workerDisplayName} service={theme.service} />
          )}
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
