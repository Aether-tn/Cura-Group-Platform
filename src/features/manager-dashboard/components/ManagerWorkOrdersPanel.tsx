import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Plus, X } from 'lucide-react';
import { assetsApi } from '@/services/assets.api';
import { propertiesApi } from '@/services/properties.api';
import { serviceAgreementsApi } from '@/services/serviceAgreements.api';
import {
  type WorkOrder,
  type WorkOrderStatus,
  type WorkOrderTask,
  workOrdersApi,
} from '@/services/workOrders.api';
import { usersApi } from '@/services/users.api';
import { useAuthStore } from '@/app/store';
import { ApiError } from '@/lib/http';
import FormField from '@/components/ui/FormField';

const STATUS_LABELS: Record<WorkOrderStatus, string> = {
  DRAFT: 'Brouillon',
  OPEN: 'À réaliser',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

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
  const [workerId, setWorkerId] = useState('');
  const [taskId, setTaskId] = useState('');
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
    mutationFn: () =>
      workOrdersApi.assignWorker(selectedOrder!.id, {
        workerId,
        ...(taskId ? { taskId } : {}),
      }),
    onSuccess: async () => {
      setWorkerId('');
      setTaskId('');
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
  const properties = propertiesQuery.data?.data ?? [];
  const workers = workersQuery.data?.data ?? [];
  const agreementServiceCodes = new Set(
    (agreementServicesQuery.data ?? []).map((service) => service.serviceCode.toLocaleUpperCase())
  );
  const isServiceScoped = Boolean(currentServiceAgreementId);
  const eligibleWorkers = isServiceScoped
    ? workers.filter((worker) =>
        worker.services?.some(
          (service) =>
            service.isActive && agreementServiceCodes.has(service.code.toLocaleUpperCase())
        )
      )
    : [];
  const agreementsForProperty = (propertyId: string) =>
    (serviceAgreementsQuery.data ?? []).filter(({ properties: agreementProperties }) =>
      agreementProperties.some((agreementProperty) => agreementProperty.propertyId === propertyId)
    );
  const tasks = tasksQuery.data?.data ?? [];
  const assignments = assignmentsQuery.data ?? [];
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
      <section className="manager-dashboard__panel manager-work-orders" id="manager-interventions">
        <div className="manager-dashboard__section-heading">
          <div>
            <span className="manager-dashboard__eyebrow">Suivi opérationnel</span>
            <h2>{viewMode === 'archived' ? 'Archives des interventions' : 'Ordres de travail'}</h2>
          </div>
          {viewMode === 'active' && (
            <button
              className="manager-work-orders__create"
              type="button"
              onClick={() => onCreateOpenChange(true)}
            >
              <Plus size={16} aria-hidden="true" />
              Créer un ordre
            </button>
          )}
        </div>
        {queryError && (
          <p className="manager-work-orders__error" role="alert">
            {getErrorMessage(queryError)}
          </p>
        )}
        {ordersQuery.isPending ? (
          <p className="manager-dashboard__empty-state" role="status">
            Chargement des ordres de travail…
          </p>
        ) : orders.length === 0 ? (
          <p className="manager-dashboard__empty-state">
            {viewMode === 'archived'
              ? 'Aucune intervention terminée ou annulée.'
              : 'Aucun ordre de travail. Créez-en un pour organiser une intervention.'}
          </p>
        ) : (
          <div className="manager-work-orders__list">
            {orders.map((order) => (
              <article className="manager-work-orders__item" key={order.id}>
                <span className="manager-dashboard__service-dot" aria-hidden="true" />
                <span className="manager-work-orders__copy">
                  <strong>{order.title}</strong>
                  <small>
                    {order.workOrderNumber} ·{' '}
                    {propertyById.get(order.propertyId)?.name ??
                      `Bien ${order.propertyId.slice(0, 8)}`}{' '}
                    · {formatDate(order.scheduledStartAt)}
                  </small>
                </span>
                <span
                  className={`manager-work-orders__status manager-work-orders__status--${order.status.toLowerCase()}`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
                {order.status === 'DRAFT' ? (
                  <button
                    className="manager-work-orders__action"
                    type="button"
                    onClick={() => {
                      setSelectedOrder(order);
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
                  </button>
                ) : (
                  <div className="manager-work-orders__actions">
                    {order.status === 'OPEN' && (
                      <button
                        className="manager-work-orders__action"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => transitionMutation.mutate({ order, action: 'start' })}
                      >
                        Démarrer
                      </button>
                    )}
                    {order.status === 'IN_PROGRESS' && (
                      <button
                        className="manager-work-orders__action"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => transitionMutation.mutate({ order, action: 'complete' })}
                      >
                        Terminer
                      </button>
                    )}
                    {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                      <button
                        className="manager-work-orders__action manager-work-orders__action--quiet"
                        type="button"
                        disabled={transitionMutation.isPending}
                        onClick={() => {
                          if (window.confirm(`Annuler l’ordre ${order.workOrderNumber} ?`)) {
                            transitionMutation.mutate({ order, action: 'cancel' });
                          }
                        }}
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                )}
                {order.status !== 'DRAFT' && (
                  <button
                    className="manager-work-orders__action"
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                  >
                    Voir
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
        {transitionMutation.error && (
          <p className="manager-work-orders__error" role="alert">
            {getErrorMessage(transitionMutation.error)}
          </p>
        )}

        <div className="manager-work-orders__schedule">
          <div className="manager-work-orders__schedule-heading">
            <CalendarDays size={17} aria-hidden="true" />
            <h3>Planning des 7 prochains jours</h3>
          </div>
          {scheduleQuery.isPending ? (
            <p className="manager-work-orders__muted">Chargement du planning…</p>
          ) : !scheduleQuery.data?.length ? (
            <p className="manager-work-orders__muted">
              Aucune intervention planifiée cette semaine.
            </p>
          ) : (
            scheduleQuery.data.slice(0, 5).map((entry) => (
              <div className="manager-work-orders__schedule-item" key={entry.id}>
                <strong>{entry.taskTitle ?? entry.workOrderTitle}</strong>
                <span>{entry.workOrderNumber}</span>
                <time dateTime={entry.startAt}>{formatDate(entry.startAt)}</time>
              </div>
            ))
          )}
        </div>
      </section>

      {isCreateOpen && (
        <div className="manager-workflow-overlay">
          <button
            className="manager-workflow-overlay__backdrop"
            type="button"
            aria-label="Fermer la création"
            onClick={() => onCreateOpenChange(false)}
          />
          <section
            className="manager-workflow manager-work-orders__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-work-order-title"
          >
            <header className="manager-workflow__header">
              <div>
                <span className="manager-dashboard__eyebrow">Nouvelle intervention</span>
                <h2 id="create-work-order-title">Créer un ordre de travail</h2>
              </div>
              <button
                className="manager-workflow__close"
                type="button"
                aria-label="Fermer"
                onClick={() => onCreateOpenChange(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <form className="manager-workflow__body" onSubmit={submitCreate}>
              <FormField className="manager-work-orders__field" label="Bien immobilier">
                <select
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
                </select>
                {propertiesQuery.error && (
                  <small className="manager-work-orders__error">
                    {getErrorMessage(propertiesQuery.error)}
                  </small>
                )}
                {!propertiesQuery.isPending &&
                  !propertiesQuery.error &&
                  properties.length === 0 && (
                    <small className="manager-work-orders__error">
                      Aucun bien actif disponible pour créer un ordre.
                    </small>
                  )}
              </FormField>
              <FormField
                className="manager-work-orders__field"
                label="Contrat / spécialité de l’intervention"
              >
                <select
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
                </select>
                <small>
                  Le contrat détermine quels travailleurs spécialisés pourront être affectés.
                </small>
                {serviceAgreementsQuery.error && (
                  <small className="manager-work-orders__error">
                    {getErrorMessage(serviceAgreementsQuery.error)}
                  </small>
                )}
              </FormField>
              <FormField className="manager-work-orders__field" label="Titre">
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex. Réparer la pompe de la piscine"
                />
              </FormField>
              <FormField className="manager-work-orders__field" label="Description (facultative)">
                <textarea
                  maxLength={1000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Précisions utiles pour l’équipe"
                  rows={3}
                />
              </FormField>
              {createMutation.error && (
                <p className="manager-work-orders__error" role="alert">
                  {getErrorMessage(createMutation.error)}
                </p>
              )}
              <footer className="manager-workflow__footer">
                <button
                  className="manager-workflow__secondary"
                  type="button"
                  onClick={() => onCreateOpenChange(false)}
                >
                  Fermer
                </button>
                <button
                  className="manager-workflow__primary"
                  type="submit"
                  disabled={createMutation.isPending || properties.length === 0}
                >
                  {createMutation.isPending ? 'Création…' : 'Créer le brouillon'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {selectedOrder && (
        <div className="manager-workflow-overlay">
          <button
            className="manager-workflow-overlay__backdrop"
            type="button"
            aria-label="Fermer la configuration"
            onClick={() => {
              setSelectedOrder(null);
              setEditingOrder(false);
              setEditingTaskId('');
            }}
          />
          <section
            className="manager-workflow manager-work-orders__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-work-order-title"
          >
            <header className="manager-workflow__header">
              <div>
                <span className="manager-dashboard__eyebrow">{currentOrder?.workOrderNumber}</span>
                <h2 id="manage-work-order-title">{currentOrder?.title}</h2>
              </div>
              <button
                className="manager-workflow__close"
                type="button"
                aria-label="Fermer"
                onClick={() => {
                  setSelectedOrder(null);
                  setEditingOrder(false);
                  setEditingTaskId('');
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div className="manager-workflow__body">
              {orderDetailsQuery.isPending ? (
                <p className="manager-work-orders__muted" role="status">
                  Chargement de l’ordre…
                </p>
              ) : orderDetailsQuery.isError ? (
                <p className="manager-work-orders__error" role="alert">
                  {getErrorMessage(orderDetailsQuery.error)}
                </p>
              ) : (
                <div className="manager-work-orders__section">
                  <div className="manager-work-orders__section-heading">
                    <h3>Informations de l’ordre</h3>
                    {currentOrder?.status === 'DRAFT' && (
                      <button
                        className="manager-work-orders__action"
                        type="button"
                        onClick={() => setEditingOrder(true)}
                      >
                        {editingOrder ? 'Annuler' : 'Modifier'}
                      </button>
                    )}
                  </div>
                  {editingOrder ? (
                    <form className="manager-work-orders__edit-form" onSubmit={submitOrderUpdate}>
                      <FormField className="manager-work-orders__field" label="Titre">
                        <input
                          name="title"
                          required
                          minLength={2}
                          maxLength={150}
                          defaultValue={currentOrder?.title}
                        />
                      </FormField>
                      <FormField className="manager-work-orders__field" label="Description">
                        <textarea
                          name="description"
                          maxLength={1000}
                          rows={3}
                          defaultValue={currentOrder?.description ?? ''}
                        />
                      </FormField>
                      <FormField
                        className="manager-work-orders__field"
                        label="Contrat / spécialité de l’intervention"
                      >
                        <select
                          name="serviceAgreementId"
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
                        </select>
                        <small>
                          Le contrat associé filtre les travailleurs selon leurs services actifs.
                        </small>
                        {serviceAgreementsQuery.error && (
                          <small className="manager-work-orders__error">
                            {getErrorMessage(serviceAgreementsQuery.error)}
                          </small>
                        )}
                      </FormField>
                      <button
                        className="manager-workflow__primary"
                        type="submit"
                        disabled={updateOrderMutation.isPending}
                      >
                        {updateOrderMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                      </button>
                    </form>
                  ) : (
                    <p className="manager-work-orders__muted">
                      {currentOrder?.description || 'Aucune description.'}
                    </p>
                  )}
                  {updateOrderMutation.error && (
                    <p className="manager-work-orders__error" role="alert">
                      {getErrorMessage(updateOrderMutation.error)}
                    </p>
                  )}
                </div>
              )}

              <div className="manager-work-orders__section">
                <h3>Tâches</h3>
                {tasksQuery.isPending ? (
                  <p className="manager-work-orders__muted">Chargement des tâches…</p>
                ) : tasks.length ? (
                  <ul className="manager-work-orders__task-list">
                    {tasks.map((task) => (
                      <li key={task.id}>
                        {editingTaskId === task.id ? (
                          <form
                            className="manager-work-orders__task-edit"
                            onSubmit={(event) => {
                              event.preventDefault();
                              updateTaskMutation.mutate({
                                taskId: task.id,
                                title: editingTaskTitle.trim(),
                              });
                            }}
                          >
                            <FormField
                              className="manager-work-orders__field"
                              label="Titre de la tâche"
                            >
                              <input
                                required
                                minLength={2}
                                maxLength={150}
                                value={editingTaskTitle}
                                onChange={(event) => setEditingTaskTitle(event.target.value)}
                              />
                            </FormField>
                            <button
                              className="manager-workflow__primary"
                              type="submit"
                              disabled={updateTaskMutation.isPending}
                            >
                              Enregistrer
                            </button>
                            <button
                              className="manager-workflow__secondary"
                              type="button"
                              onClick={() => setEditingTaskId('')}
                            >
                              Annuler
                            </button>
                          </form>
                        ) : (
                          <div className="manager-work-orders__task">
                            <span>{task.title}</span>
                            <small>
                              {task.status === 'TODO'
                                ? 'À faire'
                                : task.status === 'IN_PROGRESS'
                                  ? 'En cours'
                                  : task.status === 'COMPLETED'
                                    ? 'Terminée'
                                    : 'Annulée'}
                            </small>
                            {(task.scheduledStartAt || task.scheduledEndAt) && (
                              <small>
                                {formatDate(task.scheduledStartAt)} —{' '}
                                {formatDate(task.scheduledEndAt)}
                              </small>
                            )}
                          </div>
                        )}
                        {currentOrder?.status === 'DRAFT' && editingTaskId !== task.id && (
                          <div className="manager-work-orders__task-actions">
                            <button
                              className="manager-work-orders__action"
                              type="button"
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setEditingTaskTitle(task.title);
                              }}
                            >
                              Modifier
                            </button>
                            <button
                              className="manager-work-orders__action manager-work-orders__action--quiet"
                              type="button"
                              disabled={deleteTaskMutation.isPending}
                              onClick={() => {
                                if (window.confirm(`Supprimer la tâche « ${task.title} » ?`)) {
                                  deleteTaskMutation.mutate(task.id);
                                }
                              }}
                            >
                              Supprimer
                            </button>
                          </div>
                        )}
                        {currentOrder?.status === 'DRAFT' && (
                          <form
                            className="manager-work-orders__task-schedule"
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
                            <FormField className="manager-work-orders__field" label="Début tâche">
                              <input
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
                            <FormField className="manager-work-orders__field" label="Fin tâche">
                              <input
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
                            <button
                              className="manager-work-orders__action"
                              type="submit"
                              disabled={taskScheduleMutation.isPending}
                            >
                              Planifier
                            </button>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="manager-work-orders__muted">Aucune tâche ajoutée.</p>
                )}
                {tasksQuery.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(tasksQuery.error)}
                  </p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form className="manager-work-orders__inline-form" onSubmit={submitTask}>
                    <FormField className="manager-work-orders__field" label="Ajouter une tâche">
                      <input
                        required
                        minLength={2}
                        maxLength={150}
                        value={taskTitle}
                        onChange={(event) => setTaskTitle(event.target.value)}
                        placeholder="Ex. Contrôler le moteur"
                      />
                    </FormField>
                    <button
                      className="manager-workflow__primary"
                      type="submit"
                      disabled={taskMutation.isPending}
                    >
                      {taskMutation.isPending ? 'Ajout…' : 'Ajouter'}
                    </button>
                  </form>
                )}
                {taskMutation.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(taskMutation.error)}
                  </p>
                )}
                {taskScheduleMutation.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(taskScheduleMutation.error)}
                  </p>
                )}
                {(updateTaskMutation.error || deleteTaskMutation.error) && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(updateTaskMutation.error ?? deleteTaskMutation.error)}
                  </p>
                )}
              </div>

              <div className="manager-work-orders__section">
                <h3>Équipe affectée</h3>
                {currentOrder?.status === 'DRAFT' && !currentServiceAgreementId && (
                  <p className="manager-work-orders__muted" role="status">
                    Associez un contrat de service à cet ordre pour limiter l’affectation aux
                    travailleurs spécialisés. Modifiez l’ordre ci-dessus pour choisir le contrat.
                  </p>
                )}
                {currentServiceAgreementId && agreementServicesQuery.isPending && (
                  <p className="manager-work-orders__muted" role="status">
                    Chargement des spécialités du contrat…
                  </p>
                )}
                {currentServiceAgreementId && agreementServicesQuery.isError && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(agreementServicesQuery.error)}
                  </p>
                )}
                {assignmentsQuery.isPending ? (
                  <p className="manager-work-orders__muted">Chargement des affectations…</p>
                ) : assignments.length ? (
                  <ul className="manager-work-orders__task-list">
                    {assignments.map((assignment) => (
                      <li key={assignment.id}>
                        <span>{assignment.worker.email}</span>
                        <small>{assignment.task?.title ?? 'Ordre complet'}</small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="manager-work-orders__muted">Aucun travailleur affecté.</p>
                )}
                {assignmentsQuery.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(assignmentsQuery.error)}
                  </p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form className="manager-work-orders__inline-form" onSubmit={submitAssignment}>
                    <FormField className="manager-work-orders__field" label="Travailleur">
                      <select
                        required
                        value={workerId}
                        onChange={(event) => setWorkerId(event.target.value)}
                        disabled={workersQuery.isPending}
                      >
                        <option value="">
                          {workersQuery.isPending
                            ? 'Chargement des travailleurs…'
                            : 'Sélectionner un travailleur'}
                        </option>
                        {eligibleWorkers.map((worker) => (
                          <option key={worker.id} value={worker.id}>
                            {worker.email} ·{' '}
                            {worker.services
                              ?.filter(
                                (service) =>
                                  service.isActive &&
                                  agreementServiceCodes.has(service.code.toLocaleUpperCase())
                              )
                              .map((service) => service.name)
                              .join(', ')}
                          </option>
                        ))}
                      </select>
                      {workersQuery.error && (
                        <small className="manager-work-orders__error">
                          {getErrorMessage(workersQuery.error)}
                        </small>
                      )}
                      {currentServiceAgreementId &&
                        agreementServicesQuery.isSuccess &&
                        eligibleWorkers.length === 0 && (
                          <small className="manager-work-orders__error">
                            Aucun travailleur actif ne possède les services de ce contrat.
                          </small>
                        )}
                    </FormField>
                    <FormField className="manager-work-orders__field" label="Tâche (facultative)">
                      <select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
                        <option value="">Ordre complet</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <button
                      className="manager-workflow__primary"
                      type="submit"
                      disabled={
                        assignmentMutation.isPending ||
                        !currentServiceAgreementId ||
                        agreementServicesQuery.isPending ||
                        agreementServicesQuery.isError ||
                        eligibleWorkers.length === 0
                      }
                    >
                      {assignmentMutation.isPending ? 'Affectation…' : 'Affecter'}
                    </button>
                  </form>
                )}
                {assignmentMutation.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(assignmentMutation.error)}
                  </p>
                )}
              </div>

              <div className="manager-work-orders__section">
                <h3>Équipements associés</h3>
                {assetsQuery.isPending ? (
                  <p className="manager-work-orders__muted">Chargement des équipements…</p>
                ) : assetsQuery.isError ? (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(assetsQuery.error)}
                  </p>
                ) : assets.length ? (
                  <ul className="manager-work-orders__asset-list">
                    {assets.map((asset) => (
                      <li key={asset.id}>
                        <strong>{asset.name ?? asset.label ?? asset.code ?? asset.id}</strong>
                        {(asset.name || asset.label || asset.code) && <small>{asset.id}</small>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="manager-work-orders__muted">Aucun équipement associé.</p>
                )}
                {currentOrder?.status === 'DRAFT' && (
                  <form
                    className="manager-work-orders__asset-form"
                    onSubmit={submitAssetReplacement}
                  >
                    {selectedAssetIds.length > 0 && (
                      <p className="manager-work-orders__muted">
                        {selectedAssetIds.length} équipement(s) sélectionné(s).
                      </p>
                    )}
                    {availableAssetsQuery.isPending ? (
                      <p className="manager-work-orders__muted" role="status">
                        Chargement des équipements du bien…
                      </p>
                    ) : availableAssetsQuery.isError ? (
                      <p className="manager-work-orders__error" role="alert">
                        {getErrorMessage(availableAssetsQuery.error)}
                      </p>
                    ) : assetsQuery.isPending ? (
                      <p className="manager-work-orders__muted" role="status">
                        Chargement des équipements associés…
                      </p>
                    ) : assetsQuery.isError ? (
                      <p className="manager-work-orders__error" role="alert">
                        {getErrorMessage(assetsQuery.error)}
                      </p>
                    ) : availableAssets.length === 0 ? (
                      <p className="manager-work-orders__muted">
                        Aucun équipement actif disponible pour ce bien.
                      </p>
                    ) : (
                      <details className="manager-work-orders__asset-picker">
                        <summary>Choisir les équipements ({selectedAssetIds.length})</summary>
                        <div className="manager-work-orders__asset-picker-panel">
                          <FormField
                            className="manager-work-orders__field"
                            label="Rechercher par nom ou référence"
                          >
                            <input
                              type="search"
                              value={assetSearch}
                              onChange={(event) => setAssetSearch(event.target.value)}
                              placeholder="Ex. pompe"
                            />
                          </FormField>
                          <div
                            className="manager-work-orders__asset-picker-list"
                            aria-label="Équipements disponibles"
                          >
                            {filteredAvailableAssets.length === 0 ? (
                              <p className="manager-work-orders__muted">
                                Aucun équipement ne correspond à la recherche.
                              </p>
                            ) : (
                              filteredAvailableAssets.map((asset) => (
                                <label className="manager-work-orders__asset-option" key={asset.id}>
                                  <input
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
                                  <span>
                                    <strong>{asset.name}</strong>
                                    <small>{asset.reference}</small>
                                  </span>
                                </label>
                              ))
                            )}
                          </div>
                        </div>
                      </details>
                    )}
                    <button
                      className="manager-workflow__primary"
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
                    </button>
                  </form>
                )}
                {replaceAssetsMutation.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(replaceAssetsMutation.error)}
                  </p>
                )}
              </div>

              <div className="manager-work-orders__section">
                <h3>Planification</h3>
                <p className="manager-work-orders__muted">
                  {currentOrder?.scheduledStartAt
                    ? `${formatDate(currentOrder.scheduledStartAt)} — ${formatDate(currentOrder.scheduledEndAt)}`
                    : 'Aucun horaire défini.'}
                </p>
                {currentOrder?.status === 'DRAFT' && (
                  <form className="manager-work-orders__inline-form" onSubmit={submitSchedule}>
                    <FormField className="manager-work-orders__field" label="Début">
                      <input
                        required
                        type="datetime-local"
                        value={schedule.startAt}
                        onChange={(event) =>
                          setSchedule((current) => ({ ...current, startAt: event.target.value }))
                        }
                      />
                    </FormField>
                    <FormField className="manager-work-orders__field" label="Fin">
                      <input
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
                      <small className="manager-work-orders__error">
                        La date de fin doit être postérieure à la date de début.
                      </small>
                    )}
                    <button
                      className="manager-workflow__primary"
                      type="submit"
                      disabled={
                        scheduleMutation.isPending ||
                        new Date(schedule.endAt) <= new Date(schedule.startAt)
                      }
                    >
                      {scheduleMutation.isPending ? 'Planification…' : 'Enregistrer'}
                    </button>
                  </form>
                )}
                {scheduleMutation.error && (
                  <p className="manager-work-orders__error" role="alert">
                    {getErrorMessage(scheduleMutation.error)}
                  </p>
                )}
              </div>

              {currentOrder?.status === 'DRAFT' && (
                <div className="manager-work-orders__open">
                  <p className="manager-work-orders__muted">
                    Pour ouvrir l’ordre, ajoutez au moins un horaire et un travailleur affecté.
                  </p>
                  <button
                    className="manager-workflow__primary"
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
                  </button>
                  {transitionMutation.error && (
                    <p className="manager-work-orders__error" role="alert">
                      {getErrorMessage(transitionMutation.error)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
