import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type WorkOrder,
  type WorkOrderStatus,
  type WorkOrderTask,
  workOrdersApi,
} from '@/services/workOrders.api';
import {
  PlusIcon,
  CloseIcon,
  CalendarIcon,
  ListIcon,
  TeamIcon,
  EquipmentIcon,
  TimeIcon,
  DocumentIcon,
} from '@/components/ui/icons';
import { assetsApi } from '@/services/assets.api';
import { propertiesApi } from '@/services/properties.api';
import { serviceAgreementsApi } from '@/services/serviceAgreements.api';
import { usersApi } from '@/services/users.api';
import { useAuthStore } from '@/app/store';
import { ApiError } from '@/lib/http';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import ManagerWorkOrderIssuesSection from './ManagerWorkOrderIssuesSection';

const STATUS_LABELS: Record<WorkOrderStatus, string> = {
  DRAFT: 'Brouillon',
  OPEN: 'À réaliser',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

const STATUS_CLASS: Record<WorkOrderStatus, string> = {
  DRAFT: 'bg-[#fbf2df] text-[#84692f]',
  OPEN: 'bg-[#d4e5f9] text-[#1d64bc]',
  IN_PROGRESS: 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]',
  COMPLETED: 'bg-[#e4f3e8] text-[#1e8e3e]',
  CANCELLED: 'bg-[#e3e2dc] text-[#5f6b66]',
};

const STATUS_DOT: Record<WorkOrderStatus, string> = {
  DRAFT: 'bg-[#e9b44c]',
  OPEN: 'bg-[#1f70db]',
  IN_PROGRESS: 'bg-[#111111] dark:bg-[#f4f4f4]',
  COMPLETED: 'bg-[#1e8e3e]',
  CANCELLED: 'bg-[#5f6b66]',
};

const emptyStateClass =
  'm-0 rounded-[14px] border border-dashed border-[#e5e5e5] bg-[#fafafa] px-4 py-6 text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:bg-[#141414] dark:text-[#a3a3a3]';
const mutedClass = 'm-0 text-[12px] leading-5 text-[#737373] dark:text-[#a3a3a3]';
const errorClass = 'm-0 text-[12px] leading-5 text-[#dc2626]';
const fieldClass =
  'grid gap-1.5 text-[11px] font-bold tracking-[0.01em] text-[#171717] dark:text-[#f4f4f4] [&_small]:font-normal [&_small]:leading-5 [&_small]:text-[#737373] dark:[&_small]:text-[#a3a3a3]';
const sectionClass =
  'manager-work-orders__section grid gap-3 rounded-[16px] border border-[#ececec] bg-white p-4 shadow-[0_1px_2px_rgb(17_17_17_/_4%)] dark:border-[#2e2e2e] dark:bg-[#1a1a1a]';
const dialogClass =
  'relative grid w-[min(100%,720px)] max-h-[min(880px,calc(100dvh-32px))] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[20px] shadow-[0_28px_80px_rgb(0_0_0_/_28%)] max-[760px]:max-h-[calc(100dvh-16px)] max-[760px]:rounded-[16px]';
const manageDialogClass = `${dialogClass} grid-rows-[auto_minmax(0,1fr)_auto]`;
const overlayClass = 'fixed inset-0 z-40 grid place-items-center p-4 max-[760px]:p-2';
const backdropClass = 'absolute inset-0 border-0 bg-[rgb(17_17_17_/_52%)] backdrop-blur-[6px]';
const eyebrowClass =
  'm-0 text-[10px] font-[750] tracking-[0.14em] text-[#737373] uppercase dark:text-[#a3a3a3]';
const dialogHeaderClass =
  'flex items-start justify-between gap-4 border-b border-[#ececec] bg-white px-5 py-4 dark:border-[#2e2e2e] dark:bg-[#1a1a1a] max-[760px]:px-4';
const dialogBodyClass =
  'grid content-start gap-3 overflow-y-auto bg-[#f6f6f4] px-4 py-4 dark:bg-[#121212] max-[760px]:px-3';
const footerClass =
  'flex flex-wrap items-center justify-between gap-3 border-t border-[#ececec] bg-white px-5 py-3.5 dark:border-[#2e2e2e] dark:bg-[#1a1a1a] max-[760px]:grid max-[760px]:grid-cols-2 max-[760px]:px-4 max-[760px]:pb-[max(12px,env(safe-area-inset-bottom))]';
const inlineFormClass = 'grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5 max-[760px]:grid-cols-1';
const choiceRowClass =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-[12px] border px-3 py-2.5 text-[12px] font-medium transition-colors';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

function formatDate(value: string | null): string {
  if (!value) return 'Non planifiée';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function toLocalDateTimeInput(value: Date): string {
  const date = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}

function getDefaultSchedule(): { startAt: string; endAt: string } {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start);
  end.setHours(end.getHours() + 1);
  return { startAt: toLocalDateTimeInput(start), endAt: toLocalDateTimeInput(end) };
}

export default function ManagerWorkOrdersPanel({
  isCreateOpen,
  onCreateOpenChange,
  viewMode = 'active',
}: {
  isCreateOpen: boolean;
  onCreateOpenChange: (isOpen: boolean) => void;
  viewMode?: 'active' | 'archived';
}) {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const orderQueryKey = ['manager-work-orders', tenantId];
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [editingOrder, setEditingOrder] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState('');
  const [editingTaskTitle, setEditingTaskTitle] = useState('');
  const [assetSelection, setAssetSelection] = useState<{
    orderId: string;
    ids: string[];
  } | null>(null);
  const [assetSearch, setAssetSearch] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [serviceAgreementId, setServiceAgreementId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [workerIds, setWorkerIds] = useState<string[]>([]);
  const [taskId, setTaskId] = useState('');
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [schedule, setSchedule] = useState(getDefaultSchedule);
  const [taskSchedules, setTaskSchedules] = useState<
    Record<string, { startAt: string; endAt: string }>
  >({});

  const dateRange = useMemo(() => {
    const from = new Date();
    const to = new Date(from);
    to.setDate(to.getDate() + 7);
    return { from: from.toISOString(), to: to.toISOString() };
  }, []);

  const ordersQuery = useQuery({
    queryKey: [...orderQueryKey, 'list'],
    queryFn: () => workOrdersApi.list({ page: 1, limit: 100, sort: 'createdAt:desc' }),
  });
  const scheduleQuery = useQuery({
    queryKey: [...orderQueryKey, 'schedule', dateRange.from],
    queryFn: () => workOrdersApi.getSchedule(dateRange.from, dateRange.to),
  });
  const propertiesQuery = useQuery({
    queryKey: ['manager-work-order-properties', tenantId],
    queryFn: propertiesApi.listActive,
  });
  const serviceAgreementsQuery = useQuery({
    queryKey: ['manager-work-order-service-agreements', tenantId],
    queryFn: async () => {
      const agreements = await serviceAgreementsApi.list();
      const agreementsWithProperties = await Promise.all(
        agreements.data.map(async (agreement) => ({
          agreement,
          properties: await serviceAgreementsApi.listProperties(agreement.id),
        }))
      );
      return agreementsWithProperties;
    },
    enabled: isCreateOpen || Boolean(selectedOrder),
  });
  const workersQuery = useQuery({
    queryKey: ['manager-work-order-workers', tenantId],
    queryFn: usersApi.listMaintenanceWorkers,
    enabled: Boolean(selectedOrder),
  });
  const tasksQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'tasks'],
    queryFn: () => workOrdersApi.listTasks(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
  });
  const assignmentsQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'assignments'],
    queryFn: () => workOrdersApi.listAssignments(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
  });
  const orderDetailsQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'details'],
    queryFn: () => workOrdersApi.get(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
  });
  const currentServiceAgreementId = selectedOrder
    ? (orderDetailsQuery.data?.serviceAgreementId ?? selectedOrder.serviceAgreementId ?? null)
    : serviceAgreementId || null;
  const agreementServicesQuery = useQuery({
    queryKey: [...orderQueryKey, currentServiceAgreementId, 'agreement-services'],
    queryFn: () => serviceAgreementsApi.listServices(currentServiceAgreementId!),
    enabled: Boolean(currentServiceAgreementId),
  });
  const assetsQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'assets'],
    queryFn: () => workOrdersApi.listAssets(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
  });
  const issuesQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'issues'],
    queryFn: () => workOrdersApi.listIssues(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
  });
  const availableAssetsQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.propertyId, 'available-assets'],
    queryFn: async () => {
      const firstPage = await assetsApi.list({
        page: 1,
        limit: 100,
        propertyId: selectedOrder!.propertyId,
        isActive: true,
        sort: 'name:asc',
      });
      if (!firstPage.meta?.pagination) {
        throw new Error('Les métadonnées de pagination sont absentes de la réponse équipements.');
      }

      const equipment = [...firstPage.data];
      for (let page = 2; page <= firstPage.meta.pagination.totalPages; page += 1) {
        const nextPage = await assetsApi.list({
          page,
          limit: 100,
          propertyId: selectedOrder!.propertyId,
          isActive: true,
          sort: 'name:asc',
        });
        if (!nextPage.meta?.pagination) {
          throw new Error('Les métadonnées de pagination sont absentes de la réponse équipements.');
        }
        equipment.push(...nextPage.data);
      }
      return equipment.filter((asset) => asset.status !== 'RETIRED');
    },
    enabled: Boolean(selectedOrder && selectedOrder.status === 'DRAFT'),
  });

  async function refreshOrderData() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [...orderQueryKey, 'list'] }),
      queryClient.invalidateQueries({ queryKey: [...orderQueryKey, 'schedule'] }),
    ]);
  }

  const createMutation = useMutation({
    mutationFn: () =>
      workOrdersApi.create({
        propertyId,
        title: title.trim(),
        ...(serviceAgreementId ? { serviceAgreementId } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
      }),
    onSuccess: async () => {
      onCreateOpenChange(false);
      setPropertyId('');
      setServiceAgreementId('');
      setTitle('');
      setDescription('');
      await refreshOrderData();
    },
  });
  const updateOrderMutation = useMutation({
    mutationFn: (input: { title: string; description: string; serviceAgreementId: string }) =>
      workOrdersApi.update(selectedOrder!.id, {
        title: input.title,
        description: input.description || null,
        serviceAgreementId: input.serviceAgreementId || null,
      }),
    onSuccess: async (updatedOrder) => {
      setSelectedOrder(updatedOrder);
      setEditingOrder(false);
      queryClient.setQueryData([...orderQueryKey, updatedOrder.id, 'details'], updatedOrder);
      await refreshOrderData();
    },
  });
  const taskMutation = useMutation({
    mutationFn: () => workOrdersApi.createTask(selectedOrder!.id, { title: taskTitle.trim() }),
    onSuccess: async () => {
      setTaskTitle('');
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'tasks'],
      });
    },
  });
  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      workOrdersApi.updateTask(selectedOrder!.id, taskId, { title }),
    onSuccess: async () => {
      setEditingTaskId('');
      setEditingTaskTitle('');
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'tasks'],
      });
    },
  });
  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => workOrdersApi.deleteTask(selectedOrder!.id, taskId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'tasks'],
      });
    },
  });
  const createIssueMutation = useMutation({
    mutationFn: (input: {
      title: string;
      description: string;
      taskId: string;
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }) =>
      workOrdersApi.createIssue(selectedOrder!.id, {
        title: input.title,
        ...(input.description ? { description: input.description } : {}),
        ...(input.taskId ? { taskId: input.taskId } : {}),
        severity: input.severity,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'issues'],
      });
    },
  });
  const updateIssueMutation = useMutation({
    mutationFn: ({
      issueId,
      input,
    }: {
      issueId: string;
      input: {
        title: string;
        description: string;
        taskId: string;
        status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
        severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      };
    }) =>
      workOrdersApi.updateIssue(selectedOrder!.id, issueId, {
        title: input.title,
        description: input.description || null,
        taskId: input.taskId || null,
        status: input.status,
        severity: input.severity,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'issues'],
      });
    },
  });
  const deleteIssueMutation = useMutation({
    mutationFn: (issueId: string) => workOrdersApi.deleteIssue(selectedOrder!.id, issueId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'issues'],
      });
    },
  });
  const replaceAssetsMutation = useMutation({
    mutationFn: () => workOrdersApi.replaceAssets(selectedOrder!.id, selectedAssetIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'assets'],
      });
    },
  });
  const taskScheduleMutation = useMutation({
    mutationFn: ({
      task,
      dates,
    }: {
      task: WorkOrderTask;
      dates: { startAt: string; endAt: string };
    }) =>
      workOrdersApi.scheduleTask(selectedOrder!.id, task.id, {
        startAt: new Date(dates.startAt).toISOString(),
        endAt: new Date(dates.endAt).toISOString(),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'tasks'],
      });
    },
  });
  const assignmentMutation = useMutation({
    mutationFn: async () => {
      for (const workerId of workerIds) {
        await workOrdersApi.assignWorker(selectedOrder!.id, {
          workerId,
          ...(taskId ? { taskId } : {}),
        });
      }
    },
    onSuccess: async () => {
      setWorkerIds([]);
      setTaskId('');
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'assignments'],
      });
    },
    onError: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...orderQueryKey, selectedOrder?.id, 'assignments'],
      });
    },
  });
  const scheduleMutation = useMutation({
    mutationFn: () =>
      workOrdersApi.schedule(selectedOrder!.id, {
        startAt: new Date(schedule.startAt).toISOString(),
        endAt: new Date(schedule.endAt).toISOString(),
      }),
    onSuccess: async (updatedOrder) => {
      setSelectedOrder(updatedOrder);
      queryClient.setQueryData([...orderQueryKey, updatedOrder.id, 'details'], updatedOrder);
      await refreshOrderData();
    },
  });
  const transitionMutation = useMutation({
    mutationFn: ({
      order,
      action,
    }: {
      order: WorkOrder;
      action: 'open' | 'start' | 'complete' | 'cancel';
    }) => workOrdersApi[action](order.id),
    onSuccess: async (updatedOrder) => {
      setSelectedOrder((current) => (current?.id === updatedOrder.id ? updatedOrder : current));
      queryClient.setQueryData([...orderQueryKey, updatedOrder.id, 'details'], updatedOrder);
      await refreshOrderData();
    },
  });

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createMutation.mutate();
  }

  function submitTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    taskMutation.mutate();
  }

  function submitOrderUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateOrderMutation.mutate({
      title: String(data.get('title') ?? '').trim(),
      description: String(data.get('description') ?? '').trim(),
      serviceAgreementId: String(data.get('serviceAgreementId') ?? ''),
    });
  }

  function submitAssetReplacement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    replaceAssetsMutation.mutate();
  }

  function submitAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    assignmentMutation.mutate();
  }

  function submitSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (new Date(schedule.endAt) <= new Date(schedule.startAt)) return;
    scheduleMutation.mutate();
  }

  const allOrders = ordersQuery.data?.data ?? [];
  const orders = allOrders.filter((order) =>
    viewMode === 'archived'
      ? order.status === 'COMPLETED' || order.status === 'CANCELLED'
      : order.status !== 'COMPLETED' && order.status !== 'CANCELLED'
  );
  const visibleOrderIds = new Set(orders.map((order) => order.id));
  const scheduleEntries = (scheduleQuery.data ?? []).filter((entry) =>
    visibleOrderIds.has(entry.workOrderId)
  );
  const properties = propertiesQuery.data?.data ?? [];
  const workers = workersQuery.data?.data ?? [];
  const agreementServiceCodes = new Set(
    (agreementServicesQuery.data ?? []).map((service) => service.serviceCode.toLocaleUpperCase())
  );
  const isServiceScoped = Boolean(currentServiceAgreementId);
  const agreementsForProperty = (propertyId: string) =>
    (serviceAgreementsQuery.data ?? []).filter(({ properties: agreementProperties }) =>
      agreementProperties.some((agreementProperty) => agreementProperty.propertyId === propertyId)
    );
  const tasks = tasksQuery.data?.data ?? [];
  const issues = issuesQuery.data ?? [];
  const assignments = assignmentsQuery.data ?? [];
  const assignedWorkerIds = new Set(
    assignments
      .filter((assignment) => (taskId ? assignment.taskId === taskId : assignment.taskId === null))
      .map((assignment) => assignment.workerId)
  );
  const eligibleWorkers = workers.filter((worker) => {
    if (assignedWorkerIds.has(worker.id)) return false;
    if (!isServiceScoped) return true;
    if (!agreementServicesQuery.isSuccess) return false;
    return Boolean(
      worker.services?.some(
        (service) => service.isActive && agreementServiceCodes.has(service.code.toLocaleUpperCase())
      )
    );
  });
  const currentOrder = orderDetailsQuery.data ?? selectedOrder;
  const assets = assetsQuery.data ?? [];
  const selectedAssetIds =
    selectedOrder && assetSelection?.orderId === selectedOrder.id
      ? assetSelection.ids
      : assets.map((asset) => asset.id);
  const availableAssets = availableAssetsQuery.data ?? [];
  const filteredAvailableAssets = availableAssets.filter((asset) =>
    `${asset.name} ${asset.reference}`
      .toLocaleLowerCase('fr-FR')
      .includes(assetSearch.trim().toLocaleLowerCase('fr-FR'))
  );
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  const queryError = ordersQuery.error ?? scheduleQuery.error;

  return (
    <>
      <Card as="section" className="p-[22px]" id="manager-interventions">
        <div className="mb-[17px] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
              Suivi opérationnel
            </span>
            <h2 className="m-0 text-lg tracking-[-0.04em]">
              {viewMode === 'archived' ? 'Archives des interventions' : 'Ordres de travail'}
            </h2>
          </div>
          {viewMode === 'active' && (
            <Button
              variant="primary"
              className="max-[760px]:w-full"
              type="button"
              onClick={() => onCreateOpenChange(true)}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Créer un ordre
            </Button>
          )}
        </div>
        {queryError && (
          <p className={errorClass} role="alert">
            {getErrorMessage(queryError)}
          </p>
        )}
        {ordersQuery.isPending ? (
          <p className={emptyStateClass} role="status">
            Chargement des ordres de travail…
          </p>
        ) : orders.length === 0 ? (
          <p className={emptyStateClass}>
            {viewMode === 'archived'
              ? 'Aucune intervention terminée ou annulée.'
              : 'Aucun ordre de travail. Créez-en un pour organiser une intervention.'}
          </p>
        ) : (
          <div className="grid gap-[9px]">
            {orders.map((order) => (
              <Card as="article" className="flex min-w-0 flex-wrap items-center gap-3 px-4 py-3.5" key={order.id}>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[order.status]}`} aria-hidden="true" />
                <span className="grid min-w-0 flex-1 gap-1 max-[760px]:basis-[calc(100%-32px)]">
                  <strong className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap">
                    {order.title}
                  </strong>
                  <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
                    {order.workOrderNumber} ·{' '}
                    {propertyById.get(order.propertyId)?.name ??
                      `Bien ${order.propertyId.slice(0, 8)}`}{' '}
                    · {formatDate(order.scheduledStartAt)}
                  </small>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_CLASS[order.status]} max-[760px]:ml-5`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
                {order.status === 'DRAFT' ? (
                  <Button
                    variant="secondary" size="sm" className="max-[760px]:ml-auto max-[760px]:w-full"
                    type="button"
                    onClick={() => {
                      setSelectedOrder(order);
                      setWorkerIds([]);
                      setTaskId('');
                      setAssetPickerOpen(false);
                      setSchedule(
                        order.scheduledStartAt && order.scheduledEndAt
                          ? {
                              startAt: toLocalDateTimeInput(new Date(order.scheduledStartAt)),
                              endAt: toLocalDateTimeInput(new Date(order.scheduledEndAt)),
                            }
                          : getDefaultSchedule()
                      );
                    }}
                  >
                    Configurer
                  </Button>
                ) : (
                  <div className="flex shrink-0 flex-wrap justify-end gap-1.5 max-[760px]:ml-auto max-[760px]:w-full">
                    {order.status === 'OPEN' && (
                      <Button
                        variant="secondary" size="sm" className="max-[760px]:flex-1"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => transitionMutation.mutate({ order, action: 'start' })}
                      >
                        Démarrer
                      </Button>
                    )}
                    {order.status === 'IN_PROGRESS' && (
                      <Button
                        variant="secondary" size="sm" className="max-[760px]:flex-1"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => transitionMutation.mutate({ order, action: 'complete' })}
                      >
                        Terminer
                      </Button>
                    )}
                    {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                      <Button
                        variant="ghost" size="sm" className="max-[760px]:flex-1"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => {
                          if (window.confirm(`Annuler l’ordre ${order.workOrderNumber} ?`)) {
                            transitionMutation.mutate({ order, action: 'cancel' });
                          }
                        }}
                      >
                        Annuler
                      </Button>
                    )}
                    <Button
                      variant="secondary" size="sm" className="max-[760px]:flex-1"
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Voir
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
        {transitionMutation.error && (
          <p className={errorClass} role="alert">
            {getErrorMessage(transitionMutation.error)}
          </p>
        )}

        <div className="mt-[21px] grid gap-[9px] border-t border-[#e5e5e5] pt-[17px] dark:border-[#2e2e2e]">
          <div className="flex items-center gap-2 text-[#111111] dark:text-[#f4f4f4]">
            <CalendarIcon size={17} aria-hidden="true" />
            <h3 className="m-0 text-[13px] text-[#171717] dark:text-[#f4f4f4]">
              Planning des 7 prochains jours
            </h3>
          </div>
          {scheduleQuery.isPending || ordersQuery.isPending ? (
            <p className={mutedClass}>Chargement du planning…</p>
          ) : scheduleEntries.length === 0 ? (
            <p className={mutedClass}>
              {viewMode === 'archived'
                ? 'Aucune intervention archivée planifiée cette semaine.'
                : 'Aucune intervention planifiée cette semaine.'}
            </p>
          ) : (
            scheduleEntries.slice(0, 5).map((entry) => (
              <div
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-b border-[#e5e5e5] py-[9px] text-[11px] dark:border-[#2e2e2e]"
                key={entry.id}
              >
                <strong className="overflow-hidden text-ellipsis whitespace-nowrap">
                  {entry.workOrderTitle}
                </strong>
                <span className="text-[#737373] dark:text-[#a3a3a3]">{entry.workOrderNumber}</span>
                {entry.taskTitle && (
                  <small className="col-span-full text-[#737373] dark:text-[#a3a3a3]">
                    {entry.taskTitle}
                  </small>
                )}
                <time
                  className="col-span-full text-[#737373] dark:text-[#a3a3a3]"
                  dateTime={entry.startAt}
                >
                  {formatDate(entry.startAt)}
                </time>
              </div>
            ))
          )}
        </div>
      </Card>

      {isCreateOpen && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer la création"
            onClick={() => onCreateOpenChange(false)}
          />
          <Card
            as="section"
            className={dialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-work-order-title"
          >
            <header className={dialogHeaderClass}>
              <div className="grid gap-1">
                <span className={eyebrowClass}>Nouvelle intervention</span>
                <h2 id="create-work-order-title" className="m-0 text-[22px] tracking-[-0.04em]">
                  Créer un ordre de travail
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => onCreateOpenChange(false)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <form
              className="grid content-start gap-4 overflow-y-auto bg-[#f6f6f4] px-5 py-5 dark:bg-[#121212] max-[760px]:px-4"
              onSubmit={submitCreate}
            >
              <FormField className={fieldClass} label="Bien immobilier">
                <Select
                  
                  required
                  value={propertyId}
                  onChange={(event) => {
                    setPropertyId(event.target.value);
                    setServiceAgreementId('');
                  }}
                  disabled={propertiesQuery.isPending}
                >
                  <option value="">
                    {propertiesQuery.isPending ? 'Chargement des biens…' : 'Sélectionner un bien'}
                  </option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.reference} — {property.name}
                    </option>
                  ))}
                </Select>
                {propertiesQuery.error && (
                  <small className={errorClass}>{getErrorMessage(propertiesQuery.error)}</small>
                )}
                {!propertiesQuery.isPending &&
                  !propertiesQuery.error &&
                  properties.length === 0 && (
                    <small className={errorClass}>
                      Aucun bien actif disponible pour créer un ordre.
                    </small>
                  )}
              </FormField>
              <FormField className={fieldClass} label="Contrat / spécialité de l’intervention">
                <Select
                  
                  value={serviceAgreementId}
                  onChange={(event) => setServiceAgreementId(event.target.value)}
                  disabled={!propertyId || serviceAgreementsQuery.isPending}
                >
                  <option value="">
                    {serviceAgreementsQuery.isPending
                      ? 'Chargement des contrats…'
                      : 'Choisir plus tard'}
                  </option>
                  {agreementsForProperty(propertyId).map(({ agreement }) => (
                    <option key={agreement.id} value={agreement.id}>
                      {agreement.title} · {agreement.agreementNumber}
                    </option>
                  ))}
                </Select>
                <small>
                  Le contrat est facultatif. Sans contrat, tous les travailleurs actifs peuvent être
                  affectés. Avec un contrat, seuls les travailleurs de ses spécialités apparaissent.
                </small>
                {propertyId &&
                  !serviceAgreementsQuery.isPending &&
                  !serviceAgreementsQuery.error &&
                  agreementsForProperty(propertyId).length === 0 && (
                    <small>
                      Aucun contrat actif n’est lié à ce bien. Vous pouvez continuer sans contrat.
                    </small>
                  )}
                {serviceAgreementsQuery.error && (
                  <small className={errorClass}>
                    {getErrorMessage(serviceAgreementsQuery.error)}
                  </small>
                )}
              </FormField>
              <FormField className={fieldClass} label="Titre">
                <Input
                  
                  required
                  minLength={2}
                  maxLength={150}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex. Réparer la pompe de la piscine"
                />
              </FormField>
              <FormField className={fieldClass} label="Description (facultative)">
                <Textarea
                  className="resize-y"
                  maxLength={1000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Précisions utiles pour l’équipe"
                  rows={3}
                />
              </FormField>
              {createMutation.error && (
                <p className={errorClass} role="alert">
                  {getErrorMessage(createMutation.error)}
                </p>
              )}
              <footer className={`${footerClass} -mx-5 -mb-5 max-[760px]:-mx-4`}>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => onCreateOpenChange(false)}
                >
                  Fermer
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={createMutation.isPending || properties.length === 0}
                >
                  {createMutation.isPending ? 'Création…' : 'Créer le brouillon'}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {selectedOrder && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer la configuration"
            onClick={() => {
              setSelectedOrder(null);
              setEditingOrder(false);
              setEditingTaskId('');
            }}
          />
          <Card
            as="section"
            className={manageDialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-work-order-title"
          >
            <header className={dialogHeaderClass}>
              <div className="grid min-w-0 gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={eyebrowClass}>{currentOrder?.workOrderNumber}</span>
                  {currentOrder && (
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_CLASS[currentOrder.status]}`}
                    >
                      {STATUS_LABELS[currentOrder.status]}
                    </span>
                  )}
                </div>
                <h2 id="manage-work-order-title" className="m-0 truncate text-[22px] tracking-[-0.04em]">
                  {currentOrder?.title}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => {
                  setSelectedOrder(null);
                  setEditingOrder(false);
                  setEditingTaskId('');
                }}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <div className={dialogBodyClass}>
              {orderDetailsQuery.isPending ? (
                <p className={mutedClass} role="status">
                  Chargement de l’ordre…
                </p>
              ) : orderDetailsQuery.isError ? (
                <p className={errorClass} role="alert">
                  {getErrorMessage(orderDetailsQuery.error)}
                </p>
              ) : (
                <div className={sectionClass}>
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                        <DocumentIcon size={16} aria-hidden="true" />
                      </span>
                      Informations de l’ordre
                    </h3>
                    {currentOrder?.status === 'DRAFT' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        type="button"
                        onClick={() => setEditingOrder((current) => !current)}
                      >
                        {editingOrder ? 'Annuler' : 'Modifier'}
                      </Button>
                    )}
                  </div>
                  {editingOrder ? (
                    <form className="grid gap-2.5" onSubmit={submitOrderUpdate}>
                      <FormField className={fieldClass} label="Titre">
                        <Input name="title"
                          required
                          minLength={2}
                          maxLength={150}
                          defaultValue={currentOrder?.title}
                        />
                      </FormField>
                      <FormField className={fieldClass} label="Description">
                        <Textarea
                          className="resize-y"
                          name="description"
                          maxLength={1000}
                          rows={3}
                          defaultValue={currentOrder?.description ?? ''}
                        />
                      </FormField>
                      <FormField
                        className={fieldClass}
                        label="Contrat / spécialité de l’intervention"
                      >
                        <Select name="serviceAgreementId"
                          defaultValue={currentOrder?.serviceAgreementId ?? ''}
                          disabled={serviceAgreementsQuery.isPending}
                        >
                          <option value="">Aucun contrat</option>
                          {currentOrder?.serviceAgreementId &&
                            !agreementsForProperty(currentOrder.propertyId).some(
                              ({ agreement }) => agreement.id === currentOrder.serviceAgreementId
                            ) && (
                              <option value={currentOrder.serviceAgreementId}>
                                Contrat associé à l’ordre
                              </option>
                            )}
                          {agreementsForProperty(currentOrder?.propertyId ?? '').map(
                            ({ agreement }) => (
                              <option key={agreement.id} value={agreement.id}>
                                {agreement.title} · {agreement.agreementNumber}
                              </option>
                            )
                          )}
                        </Select>
                        <small>
                          Le contrat est facultatif. Il filtre les travailleurs selon leurs services
                          actifs.
                        </small>
                        {currentOrder &&
                          !serviceAgreementsQuery.isPending &&
                          !serviceAgreementsQuery.error &&
                          agreementsForProperty(currentOrder.propertyId).length === 0 && (
                            <small>
                              Aucun contrat actif n’est lié à ce bien. L’affectation reste possible
                              sans contrat.
                            </small>
                          )}
                        {serviceAgreementsQuery.error && (
                          <small className={errorClass}>
                            {getErrorMessage(serviceAgreementsQuery.error)}
                          </small>
                        )}
                      </FormField>
                      <Button
                        variant="primary" size="sm" className="max-[760px]:w-full"
                        type="submit"
                        disabled={updateOrderMutation.isPending}
                      >
                        {updateOrderMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                      </Button>
                    </form>
                  ) : (
                    <p className="m-0 rounded-[12px] bg-[#f7f7f5] px-3 py-2.5 text-[13px] leading-6 text-[#3f3f3f] dark:bg-[#141414] dark:text-[#d4d4d4]">
                      {currentOrder?.description || 'Aucune description.'}
                    </p>
                  )}
                  {updateOrderMutation.error && (
                    <p className={errorClass} role="alert">
                      {getErrorMessage(updateOrderMutation.error)}
                    </p>
                  )}
                </div>
              )}

              <div className={sectionClass}>
                <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                    <ListIcon size={16} aria-hidden="true" />
                  </span>
                  Tâches
                </h3>
                {tasksQuery.isPending ? (
                  <p className={mutedClass}>Chargement des tâches…</p>
                ) : tasks.length ? (
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {tasks.map((task) => (
                      <li
                        className="grid gap-2.5 rounded-[12px] border border-[#ececec] bg-[#fafafa] p-3 text-[12px] dark:border-[#2e2e2e] dark:bg-[#141414]"
                        key={task.id}
                      >
                        {editingTaskId === task.id ? (
                          <form
                            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-end gap-2.5 max-[760px]:grid-cols-1"
                            onSubmit={(event) => {
                              event.preventDefault();
                              updateTaskMutation.mutate({
                                taskId: task.id,
                                title: editingTaskTitle.trim(),
                              });
                            }}
                          >
                            <FormField className={fieldClass} label="Titre de la tâche">
                              <Input
                                
                                required
                                minLength={2}
                                maxLength={150}
                                value={editingTaskTitle}
                                onChange={(event) => setEditingTaskTitle(event.target.value)}
                              />
                            </FormField>
                            <Button
                              variant="primary" size="sm" className="max-[760px]:w-full"
                              type="submit"
                              disabled={updateTaskMutation.isPending}
                            >
                              Enregistrer
                            </Button>
                            <Button
                              variant="secondary" size="sm" className="max-[760px]:w-full"
                              type="button"
                              onClick={() => setEditingTaskId('')}
                            >
                              Annuler
                            </Button>
                          </form>
                        ) : (
                          <div className="flex justify-between gap-2.5">
                            <span>{task.title}</span>
                            <small className="text-[#737373] dark:text-[#a3a3a3]">
                              {task.status === 'TODO'
                                ? 'À faire'
                                : task.status === 'IN_PROGRESS'
                                  ? 'En cours'
                                  : task.status === 'COMPLETED'
                                    ? 'Terminée'
                                    : 'Annulée'}
                            </small>
                            {(task.scheduledStartAt || task.scheduledEndAt) && (
                              <small className="text-[#737373] dark:text-[#a3a3a3]">
                                {formatDate(task.scheduledStartAt)} —{' '}
                                {formatDate(task.scheduledEndAt)}
                              </small>
                            )}
                          </div>
                        )}
                        {currentOrder?.status === 'DRAFT' && editingTaskId !== task.id && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="secondary" size="sm"
                              type="button"
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setEditingTaskTitle(task.title);
                              }}
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="ghost" size="sm"
                              type="button"
                              disabled={deleteTaskMutation.isPending}
                              onClick={() => {
                                if (window.confirm(`Supprimer la tâche « ${task.title} » ?`)) {
                                  deleteTaskMutation.mutate(task.id);
                                }
                              }}
                            >
                              Supprimer
                            </Button>
                          </div>
                        )}
                        {currentOrder?.status === 'DRAFT' && (
                          <form
                            className="grid grid-cols-[repeat(2,minmax(0,1fr))_auto] items-end gap-2 max-[760px]:grid-cols-1"
                            onSubmit={(event) => {
                              event.preventDefault();
                              const dates =
                                taskSchedules[task.id] ??
                                (task.scheduledStartAt && task.scheduledEndAt
                                  ? {
                                      startAt: toLocalDateTimeInput(
                                        new Date(task.scheduledStartAt)
                                      ),
                                      endAt: toLocalDateTimeInput(new Date(task.scheduledEndAt)),
                                    }
                                  : getDefaultSchedule());
                              if (new Date(dates.endAt) > new Date(dates.startAt)) {
                                taskScheduleMutation.mutate({ task, dates });
                              }
                            }}
                          >
                            <FormField className={fieldClass} label="Début tâche">
                              <Input
                                
                                required
                                type="datetime-local"
                                value={
                                  taskSchedules[task.id]?.startAt ??
                                  (task.scheduledStartAt
                                    ? toLocalDateTimeInput(new Date(task.scheduledStartAt))
                                    : '')
                                }
                                onChange={(event) =>
                                  setTaskSchedules((current) => ({
                                    ...current,
                                    [task.id]: {
                                      ...(current[task.id] ?? getDefaultSchedule()),
                                      startAt: event.target.value,
                                    },
                                  }))
                                }
                              />
                            </FormField>
                            <FormField className={fieldClass} label="Fin tâche">
                              <Input
                                
                                required
                                type="datetime-local"
                                min={
                                  taskSchedules[task.id]?.startAt ??
                                  (task.scheduledStartAt
                                    ? toLocalDateTimeInput(new Date(task.scheduledStartAt))
                                    : undefined)
                                }
                                value={
                                  taskSchedules[task.id]?.endAt ??
                                  (task.scheduledEndAt
                                    ? toLocalDateTimeInput(new Date(task.scheduledEndAt))
                                    : '')
                                }
                                onChange={(event) =>
                                  setTaskSchedules((current) => ({
                                    ...current,
                                    [task.id]: {
                                      ...(current[task.id] ?? getDefaultSchedule()),
                                      endAt: event.target.value,
                                    },
                                  }))
                                }
                              />
                            </FormField>
                            <Button
                              variant="secondary" size="sm" className="max-[760px]:w-full"
                              type="submit"
                              disabled={taskScheduleMutation.isPending}
                            >
                              Planifier
                            </Button>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={emptyStateClass}>Aucune tâche ajoutée.</p>
                )}
                {tasksQuery.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(tasksQuery.error)}
                  </p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form className={inlineFormClass} onSubmit={submitTask}>
                    <FormField className={fieldClass} label="Ajouter une tâche">
                      <Input
                        
                        required
                        minLength={2}
                        maxLength={150}
                        value={taskTitle}
                        onChange={(event) => setTaskTitle(event.target.value)}
                        placeholder="Ex. Contrôler le moteur"
                      />
                    </FormField>
                    <Button
                      variant="primary" size="sm" className="max-[760px]:w-full"
                      type="submit"
                      disabled={taskMutation.isPending}
                    >
                      {taskMutation.isPending ? 'Ajout…' : 'Ajouter'}
                    </Button>
                  </form>
                )}
                {taskMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(taskMutation.error)}
                  </p>
                )}
                {taskScheduleMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(taskScheduleMutation.error)}
                  </p>
                )}
                {(updateTaskMutation.error || deleteTaskMutation.error) && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(updateTaskMutation.error ?? deleteTaskMutation.error)}
                  </p>
                )}
              </div>

              <ManagerWorkOrderIssuesSection
                issues={issues}
                tasks={tasks}
                loading={issuesQuery.isPending}
                errorMessage={issuesQuery.error ? getErrorMessage(issuesQuery.error) : null}
                canMutate={
                  currentOrder?.status !== 'COMPLETED' && currentOrder?.status !== 'CANCELLED'
                }
                busy={
                  createIssueMutation.isPending ||
                  updateIssueMutation.isPending ||
                  deleteIssueMutation.isPending
                }
                actionError={
                  createIssueMutation.error || updateIssueMutation.error || deleteIssueMutation.error
                    ? getErrorMessage(
                        createIssueMutation.error ??
                          updateIssueMutation.error ??
                          deleteIssueMutation.error
                      )
                    : null
                }
                onCreate={async (input) => {
                  await createIssueMutation.mutateAsync(input);
                }}
                onUpdate={async (issueId, input) => {
                  await updateIssueMutation.mutateAsync({ issueId, input });
                }}
                onDelete={async (issueId) => {
                  await deleteIssueMutation.mutateAsync(issueId);
                }}
              />

              <div className={sectionClass}>
                <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                    <TeamIcon size={16} aria-hidden="true" />
                  </span>
                  Équipe affectée
                </h3>
                {currentOrder?.status === 'DRAFT' && !currentServiceAgreementId && (
                  <p className={mutedClass} role="status">
                    Aucun contrat n’est associé. Tous les travailleurs actifs peuvent être affectés.
                    Plusieurs travailleurs peuvent être choisis.
                  </p>
                )}
                {currentServiceAgreementId && agreementServicesQuery.isPending && (
                  <p className={mutedClass} role="status">
                    Chargement des spécialités du contrat…
                  </p>
                )}
                {currentServiceAgreementId && agreementServicesQuery.isError && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(agreementServicesQuery.error)}
                  </p>
                )}
                {assignmentsQuery.isPending ? (
                  <p className={mutedClass}>Chargement des affectations…</p>
                ) : assignments.length ? (
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {assignments.map((assignment) => (
                      <li
                        className="flex items-center justify-between gap-3 rounded-[12px] border border-[#ececec] bg-[#fafafa] px-3 py-2.5 text-[12px] dark:border-[#2e2e2e] dark:bg-[#141414]"
                        key={assignment.id}
                      >
                        <span className="font-medium">{assignment.worker.email}</span>
                        <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
                          {assignment.task?.title ?? 'Ordre complet'}
                        </small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={emptyStateClass}>Aucun travailleur affecté.</p>
                )}
                {assignmentsQuery.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(assignmentsQuery.error)}
                  </p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form className="grid gap-2.5" onSubmit={submitAssignment}>
                    <FormField className={fieldClass} label="Tâche (facultative)">
                      <Select
                        value={taskId}
                        onChange={(event) => {
                          setTaskId(event.target.value);
                          setWorkerIds([]);
                        }}
                      >
                        <option value="">Ordre complet</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                          </option>
                        ))}
                      </Select>
                    </FormField>
                    <fieldset className="m-0 grid gap-2 border-0 p-0">
                      <legend className="mb-1 text-[11px] font-bold text-[#171717] dark:text-[#f4f4f4]">
                        Travailleurs
                      </legend>
                      {workersQuery.isPending ? (
                        <p className={mutedClass}>Chargement des travailleurs…</p>
                      ) : eligibleWorkers.length ? (
                        <div className="grid gap-2">
                          {eligibleWorkers.map((worker) => {
                            const serviceNames = (worker.services ?? [])
                              .filter(
                                (service) =>
                                  service.isActive &&
                                  (!isServiceScoped ||
                                    agreementServiceCodes.has(service.code.toLocaleUpperCase()))
                              )
                              .map((service) => service.name)
                              .join(', ');
                            const selected = workerIds.includes(worker.id);
                            return (
                              <label
                                className={`${choiceRowClass} ${
                                  selected
                                    ? 'border-[#111111] bg-[#f7f7f5] dark:border-[#f4f4f4] dark:bg-[#242424]'
                                    : 'border-[#ececec] bg-[#fafafa] hover:border-[#d4d4d4] dark:border-[#2e2e2e] dark:bg-[#141414]'
                                }`}
                                key={worker.id}
                              >
                                <Input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={(event) =>
                                    setWorkerIds((current) =>
                                      event.target.checked
                                        ? [...current, worker.id]
                                        : current.filter((id) => id !== worker.id)
                                    )
                                  }
                                />
                                <span className="grid min-w-0 gap-0.5">
                                  <span className="truncate">{worker.email}</span>
                                  {serviceNames && (
                                    <small className="text-[11px] font-normal text-[#737373] dark:text-[#a3a3a3]">
                                      {serviceNames}
                                    </small>
                                  )}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        <p className={emptyStateClass}>Aucun travailleur disponible pour cette cible.</p>
                      )}
                      {workersQuery.error && (
                        <small className={errorClass}>{getErrorMessage(workersQuery.error)}</small>
                      )}
                      {isServiceScoped &&
                        agreementServicesQuery.isSuccess &&
                        eligibleWorkers.length === 0 && (
                          <small className={errorClass}>
                            Aucun travailleur actif ne possède les services de ce contrat.
                          </small>
                        )}
                    </fieldset>
                    <Button
                      variant="primary"
                      size="sm"
                      className="max-[760px]:w-full"
                      type="submit"
                      disabled={
                        assignmentMutation.isPending ||
                        workerIds.length === 0 ||
                        workersQuery.isPending ||
                        (isServiceScoped &&
                          (agreementServicesQuery.isPending || agreementServicesQuery.isError))
                      }
                    >
                      {assignmentMutation.isPending
                        ? 'Affectation…'
                        : workerIds.length > 1
                          ? `Affecter ${workerIds.length} travailleurs`
                          : 'Affecter'}
                    </Button>
                  </form>
                )}
                {assignmentMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(assignmentMutation.error)}
                  </p>
                )}
              </div>

              <div className={sectionClass}>
                <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                    <EquipmentIcon size={16} aria-hidden="true" />
                  </span>
                  Équipements associés
                </h3>
                {assetsQuery.isPending ? (
                  <p className={mutedClass}>Chargement des équipements…</p>
                ) : assetsQuery.isError ? (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(assetsQuery.error)}
                  </p>
                ) : assets.length ? (
                  <ul className="m-0 grid list-none gap-[7px] p-0">
                    {assets.map((asset) => (
                      <li
                        className="grid gap-[3px] rounded-[9px] border border-[#e5e5e5] bg-white px-2.5 py-[9px] dark:border-[#2e2e2e] dark:bg-[#1a1a1a]"
                        key={asset.id}
                      >
                        <strong className="text-[11px]">
                          {asset.name ?? asset.label ?? asset.code ?? asset.id}
                        </strong>
                        {(asset.name || asset.label || asset.code) && (
                          <small className="text-[9px] text-[#737373] [overflow-wrap:anywhere] dark:text-[#a3a3a3]">
                            {asset.id}
                          </small>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={emptyStateClass}>Aucun équipement associé.</p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form className="grid gap-2.5" onSubmit={submitAssetReplacement}>
                    {selectedAssetIds.length > 0 && (
                      <p className={mutedClass}>
                        {selectedAssetIds.length} équipement(s) sélectionné(s).
                      </p>
                    )}
                    {availableAssetsQuery.isPending ? (
                      <p className={mutedClass} role="status">
                        Chargement des équipements du bien…
                      </p>
                    ) : availableAssetsQuery.isError ? (
                      <p className={errorClass} role="alert">
                        {getErrorMessage(availableAssetsQuery.error)}
                      </p>
                    ) : assetsQuery.isPending ? (
                      <p className={mutedClass} role="status">
                        Chargement des équipements associés…
                      </p>
                    ) : assetsQuery.isError ? (
                      <p className={errorClass} role="alert">
                        {getErrorMessage(assetsQuery.error)}
                      </p>
                    ) : availableAssets.length === 0 ? (
                      <p className={mutedClass}>Aucun équipement actif disponible pour ce bien.</p>
                    ) : (
                      <div className="grid gap-2.5">
                        <Button
                          variant="secondary"
                          type="button"
                          className="w-full justify-between"
                          aria-expanded={assetPickerOpen}
                          onClick={() => setAssetPickerOpen((open) => !open)}
                        >
                          Choisir les équipements ({selectedAssetIds.length})
                        </Button>
                        {assetPickerOpen && (
                        <Card as="div" className="grid gap-[9px] p-3">
                          <FormField className={fieldClass} label="Rechercher par nom ou référence">
                            <Input
                              
                              type="search"
                              value={assetSearch}
                              onChange={(event) => setAssetSearch(event.target.value)}
                              placeholder="Ex. pompe"
                            />
                          </FormField>
                          <div
                            className="grid max-h-[230px] gap-[3px] overflow-y-auto overscroll-contain p-[3px]"
                            aria-label="Équipements disponibles"
                          >
                            {filteredAvailableAssets.length === 0 ? (
                              <p className={mutedClass}>
                                Aucun équipement ne correspond à la recherche.
                              </p>
                            ) : (
                              filteredAvailableAssets.map((asset) => (
                                <label
                                  className={`${choiceRowClass} ${
                                    selectedAssetIds.includes(asset.id)
                                      ? 'border-[#111111] bg-[#f7f7f5] dark:border-[#f4f4f4] dark:bg-[#242424]'
                                      : 'border-transparent hover:bg-[#f4f4f4] dark:hover:bg-[#2a2a2a]'
                                  }`}
                                  key={asset.id}
                                >
                                  <Input
                                    type="checkbox"
                                    checked={selectedAssetIds.includes(asset.id)}
                                    onChange={(event) => {
                                      if (!selectedOrder) return;
                                      const currentIds =
                                        assetSelection?.orderId === selectedOrder.id
                                          ? assetSelection.ids
                                          : assets.map((linkedAsset) => linkedAsset.id);
                                      setAssetSelection({
                                        orderId: selectedOrder.id,
                                        ids: event.target.checked
                                          ? [...currentIds, asset.id]
                                          : currentIds.filter((id) => id !== asset.id),
                                      });
                                    }}
                                  />
                                  <span className="grid min-w-0 gap-[3px]">
                                    <strong className="overflow-hidden text-[11px] text-ellipsis text-[#171717] dark:text-[#f4f4f4]">
                                      {asset.name}
                                    </strong>
                                    <small className="text-[9px] text-[#737373] dark:text-[#a3a3a3]">
                                      {asset.reference}
                                    </small>
                                  </span>
                                </label>
                              ))
                            )}
                          </div>
                        </Card>
                        )}
                      </div>
                    )}
                    <Button
                      variant="primary" size="sm" className="max-[760px]:w-full"
                      type="submit"
                      disabled={
                        replaceAssetsMutation.isPending ||
                        availableAssetsQuery.isPending ||
                        availableAssetsQuery.isError ||
                        assetsQuery.isPending ||
                        assetsQuery.isError
                      }
                    >
                      {replaceAssetsMutation.isPending ? 'Enregistrement…' : 'Remplacer'}
                    </Button>
                  </form>
                )}
                {replaceAssetsMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(replaceAssetsMutation.error)}
                  </p>
                )}
              </div>

              <div className={sectionClass}>
                <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                    <TimeIcon size={16} aria-hidden="true" />
                  </span>
                  Planification
                </h3>
                <p className={mutedClass}>
                  {currentOrder?.scheduledStartAt
                    ? `${formatDate(currentOrder.scheduledStartAt)} — ${formatDate(currentOrder.scheduledEndAt)}`
                    : 'Aucun horaire défini.'}
                </p>
                {currentOrder?.status === 'DRAFT' && (
                  <form
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2.5 max-[760px]:grid-cols-1"
                    onSubmit={submitSchedule}
                  >
                    <FormField className={fieldClass} label="Début">
                      <Input
                        
                        required
                        type="datetime-local"
                        value={schedule.startAt}
                        onChange={(event) =>
                          setSchedule((current) => ({ ...current, startAt: event.target.value }))
                        }
                      />
                    </FormField>
                    <FormField className={fieldClass} label="Fin">
                      <Input
                        
                        required
                        type="datetime-local"
                        min={schedule.startAt}
                        value={schedule.endAt}
                        onChange={(event) =>
                          setSchedule((current) => ({ ...current, endAt: event.target.value }))
                        }
                      />
                    </FormField>
                    {new Date(schedule.endAt) <= new Date(schedule.startAt) && (
                      <small className={`${errorClass} col-span-full`}>
                        La date de fin doit être postérieure à la date de début.
                      </small>
                    )}
                    <Button
                      variant="primary" size="sm" className="max-[760px]:w-full"
                      type="submit"
                      disabled={
                        scheduleMutation.isPending ||
                        new Date(schedule.endAt) <= new Date(schedule.startAt)
                      }
                    >
                      {scheduleMutation.isPending ? 'Planification…' : 'Enregistrer'}
                    </Button>
                  </form>
                )}
                {scheduleMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(scheduleMutation.error)}
                  </p>
                )}
              </div>

            </div>
            {currentOrder?.status === 'DRAFT' && (
              <footer className="grid gap-2 border-t border-[#ececec] bg-white px-5 py-4 dark:border-[#2e2e2e] dark:bg-[#1a1a1a] max-[760px]:px-4">
                <p className={mutedClass}>
                  Pour ouvrir l’ordre, ajoutez au moins un horaire et un travailleur affecté.
                </p>
                <Button
                  variant="primary"
                  className="w-full"
                  type="button"
                  disabled={
                    transitionMutation.isPending ||
                    !currentOrder.scheduledStartAt ||
                    !currentOrder.scheduledEndAt ||
                    assignments.length === 0
                  }
                  onClick={() =>
                    transitionMutation.mutate({ order: currentOrder, action: 'open' })
                  }
                >
                  {transitionMutation.isPending ? 'Ouverture…' : 'Ouvrir l’ordre'}
                </Button>
                {transitionMutation.error && (
                  <p className={errorClass} role="alert">
                    {getErrorMessage(transitionMutation.error)}
                  </p>
                )}
              </footer>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
