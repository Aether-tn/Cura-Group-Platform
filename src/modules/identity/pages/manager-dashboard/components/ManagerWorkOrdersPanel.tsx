import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Plus, X } from 'lucide-react';
import { propertiesApi } from '@/api/properties.api';
import {
  type WorkOrder,
  type WorkOrderStatus,
  type WorkOrderTask,
  workOrdersApi,
} from '@/api/workOrders.api';
import { usersApi } from '@/api/users.api';
import { useAuthStore } from '@/store/authStore';
import { ApiError } from '@/lib/http';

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
}: {
  isCreateOpen: boolean;
  onCreateOpenChange: (isOpen: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const orderQueryKey = ['manager-work-orders', tenantId];
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [editingOrder, setEditingOrder] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState('');
  const [editingTaskTitle, setEditingTaskTitle] = useState('');
  const [assetIds, setAssetIds] = useState('');
  const [propertyId, setPropertyId] = useState('');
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
  const assetsQuery = useQuery({
    queryKey: [...orderQueryKey, selectedOrder?.id, 'assets'],
    queryFn: () => workOrdersApi.listAssets(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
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
        ...(description.trim() ? { description: description.trim() } : {}),
      }),
    onSuccess: async () => {
      onCreateOpenChange(false);
      setPropertyId('');
      setTitle('');
      setDescription('');
      await refreshOrderData();
    },
  });
  const updateOrderMutation = useMutation({
    mutationFn: (input: { title: string; description: string }) =>
      workOrdersApi.update(selectedOrder!.id, {
        title: input.title,
        description: input.description || null,
      }),
    onSuccess: async (updatedOrder) => {
      setSelectedOrder(updatedOrder);
      setEditingOrder(false);
      queryClient.setQueryData(
        [...orderQueryKey, updatedOrder.id, 'details'],
        updatedOrder
      );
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
    mutationFn: (ids: string[]) => workOrdersApi.replaceAssets(selectedOrder!.id, ids),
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
      queryClient.setQueryData(
        [...orderQueryKey, updatedOrder.id, 'details'],
        updatedOrder
      );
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
      queryClient.setQueryData(
        [...orderQueryKey, updatedOrder.id, 'details'],
        updatedOrder
      );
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
    });
  }

  function submitAssetReplacement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    replaceAssetsMutation.mutate(
      assetIds
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    );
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

  const orders = ordersQuery.data?.data ?? [];
  const properties = propertiesQuery.data?.data ?? [];
  const workers = workersQuery.data?.data ?? [];
  const tasks = tasksQuery.data?.data ?? [];
  const assignments = assignmentsQuery.data ?? [];
  const currentOrder = orderDetailsQuery.data ?? selectedOrder;
  const assets = assetsQuery.data ?? [];
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  const queryError = ordersQuery.error ?? scheduleQuery.error;

  return (
    <>
      <section className="manager-dashboard__panel manager-work-orders" id="manager-interventions">
        <div className="manager-dashboard__section-heading">
          <div>
            <span className="manager-dashboard__eyebrow">Suivi opérationnel</span>
            <h2>Ordres de travail</h2>
          </div>
          <button
            className="manager-work-orders__create"
            type="button"
            onClick={() => onCreateOpenChange(true)}
          >
            <Plus size={16} aria-hidden="true" />
            Créer un ordre
          </button>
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
            Aucun ordre de travail. Créez-en un pour organiser une intervention.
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
              <label className="manager-work-orders__field">
                Bien immobilier
                <select
                  required
                  value={propertyId}
                  onChange={(event) => setPropertyId(event.target.value)}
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
              </label>
              <label className="manager-work-orders__field">
                Titre
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex. Réparer la pompe de la piscine"
                />
              </label>
              <label className="manager-work-orders__field">
                Description (facultative)
                <textarea
                  maxLength={1000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Précisions utiles pour l’équipe"
                  rows={3}
                />
              </label>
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
                      <label className="manager-work-orders__field">
                        Titre
                        <input
                          name="title"
                          required
                          minLength={2}
                          maxLength={150}
                          defaultValue={currentOrder?.title}
                        />
                      </label>
                      <label className="manager-work-orders__field">
                        Description
                        <textarea
                          name="description"
                          maxLength={1000}
                          rows={3}
                          defaultValue={currentOrder?.description ?? ''}
                        />
                      </label>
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
                            <label className="manager-work-orders__field">
                              Titre de la tâche
                              <input
                                required
                                minLength={2}
                                maxLength={150}
                                value={editingTaskTitle}
                                onChange={(event) => setEditingTaskTitle(event.target.value)}
                              />
                            </label>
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
                            <label className="manager-work-orders__field">
                              Début tâche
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
                            </label>
                            <label className="manager-work-orders__field">
                              Fin tâche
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
                            </label>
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
                    <label className="manager-work-orders__field">
                      Ajouter une tâche
                      <input
                        required
                        minLength={2}
                        maxLength={150}
                        value={taskTitle}
                        onChange={(event) => setTaskTitle(event.target.value)}
                        placeholder="Ex. Contrôler le moteur"
                      />
                    </label>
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
                    <label className="manager-work-orders__field">
                      Travailleur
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
                        {workers.map((worker) => (
                          <option key={worker.id} value={worker.id}>
                            {worker.email}
                          </option>
                        ))}
                      </select>
                      {workersQuery.error && (
                        <small className="manager-work-orders__error">
                          {getErrorMessage(workersQuery.error)}
                        </small>
                      )}
                    </label>
                    <label className="manager-work-orders__field">
                      Tâche (facultative)
                      <select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
                        <option value="">Ordre complet</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="manager-workflow__primary"
                      type="submit"
                      disabled={assignmentMutation.isPending}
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
                    <label className="manager-work-orders__field">
                      IDs des équipements
                      <input
                        value={assetIds}
                        onChange={(event) => setAssetIds(event.target.value)}
                        placeholder="uuid-1, uuid-2"
                      />
                      <small>Séparez plusieurs identifiants par des virgules.</small>
                    </label>
                    <button
                      className="manager-workflow__primary"
                      type="submit"
                      disabled={replaceAssetsMutation.isPending}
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
                    <label className="manager-work-orders__field">
                      Début
                      <input
                        required
                        type="datetime-local"
                        value={schedule.startAt}
                        onChange={(event) =>
                          setSchedule((current) => ({ ...current, startAt: event.target.value }))
                        }
                      />
                    </label>
                    <label className="manager-work-orders__field">
                      Fin
                      <input
                        required
                        type="datetime-local"
                        min={schedule.startAt}
                        value={schedule.endAt}
                        onChange={(event) =>
                          setSchedule((current) => ({ ...current, endAt: event.target.value }))
                        }
                      />
                    </label>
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
