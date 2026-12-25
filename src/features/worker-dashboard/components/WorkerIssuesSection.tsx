import { useMemo, useState } from 'react';
import { AlertIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import FormField from '@/components/ui/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type {
  WorkOrderIssue,
  WorkOrderIssueSeverity,
  WorkOrderIssueStatus,
} from '@/services/workOrders.api';
import type { WorkerIntervention } from '../workerDashboard.types';

const fieldClass = 'grid gap-1.5 text-xs font-[650] text-[var(--worker-ink)]';

const severityLabels: Record<WorkOrderIssueSeverity, string> = {
  LOW: 'Faible',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
  CRITICAL: 'Critique',
};

const statusLabels: Record<WorkOrderIssueStatus, string> = {
  OPEN: 'Ouvert',
  IN_PROGRESS: 'En cours',
  RESOLVED: 'Résolu',
  CLOSED: 'Clos',
};

export interface WorkerIssueDraft {
  workOrderId: string;
  title: string;
  description: string;
  taskId: string;
  severity: WorkOrderIssueSeverity;
}

export default function WorkerIssuesSection({
  interventions,
  loading,
  busy,
  onCreate,
  onUpdate,
  onDelete,
}: {
  interventions: WorkerIntervention[];
  loading: boolean;
  busy: boolean;
  onCreate: (draft: WorkerIssueDraft) => Promise<void>;
  onUpdate: (
    workOrderId: string,
    issueId: string,
    input: { title: string; description: string; status: WorkOrderIssueStatus; severity: WorkOrderIssueSeverity }
  ) => Promise<void>;
  onDelete: (workOrderId: string, issueId: string) => Promise<void>;
}) {
  const openInterventions = interventions.filter(
    (intervention) => intervention.status === 'OPEN' || intervention.status === 'IN_PROGRESS'
  );
  const [workOrderId, setWorkOrderId] = useState('');
  const [taskId, setTaskId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<WorkOrderIssueSeverity>('MEDIUM');
  const [editingId, setEditingId] = useState<string | null>(null);

  const selectedIntervention =
    openInterventions.find((intervention) => intervention.id === workOrderId) ?? openInterventions[0];
  const selectedId = selectedIntervention?.id ?? '';

  const issues = useMemo(
    () =>
      interventions.flatMap((intervention) =>
        intervention.issues.map((issue) => ({ intervention, issue }))
      ),
    [interventions]
  );

  async function submitCreate() {
    if (!selectedId || title.trim().length < 2) return;
    try {
      await onCreate({
        workOrderId: selectedId,
        title: title.trim(),
        description: description.trim(),
        taskId,
        severity,
      });
      setTitle('');
      setDescription('');
      setTaskId('');
    } catch {
      return;
    }
  }

  return (
    <div className="col-span-full grid gap-4">
      <Card as="section" className="grid gap-4 p-5" aria-labelledby="worker-issue-create-title">
        <div>
          <span className="mb-1 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase">
            Intervention
          </span>
          <div className="flex items-center gap-2">
            <AlertIcon size={18} aria-hidden="true" />
            <h2 id="worker-issue-create-title" className="m-0 text-xl font-[750]">
              Signaler un problème
            </h2>
          </div>
        </div>
        {loading ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement des interventions…</p>
        ) : openInterventions.length === 0 ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">
            Aucune intervention ouverte ne permet d’ajouter un problème.
          </p>
        ) : (
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void submitCreate();
            }}
          >
            <FormField className={fieldClass} label="Intervention">
              <Select
                value={selectedId}
                onChange={(event) => {
                  setWorkOrderId(event.target.value);
                  setTaskId('');
                }}
              >
                {openInterventions.map((intervention) => (
                  <option key={intervention.id} value={intervention.id}>
                    {intervention.title} · {intervention.propertyName}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField className={fieldClass} label="Tâche concernée">
              <Select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
                <option value="">Intervention complète</option>
                {selectedIntervention?.tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField className={fieldClass} label="Titre">
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex. Portail bloqué"
                required
                minLength={2}
                maxLength={150}
              />
            </FormField>
            <FormField className={fieldClass} label="Description">
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Décrivez le problème..."
                rows={3}
                maxLength={1000}
              />
            </FormField>
            <FormField className={fieldClass} label="Urgence">
              <Select
                value={severity}
                onChange={(event) => setSeverity(event.target.value as WorkOrderIssueSeverity)}
              >
                {Object.entries(severityLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
            <Button type="submit" variant="primary" disabled={busy || title.trim().length < 2}>
              Ajouter le problème
            </Button>
          </form>
        )}
      </Card>

      <Card as="section" className="grid gap-4 p-5" aria-labelledby="worker-issue-list-title">
        <h2 id="worker-issue-list-title" className="m-0 text-xl font-[750]">
          Problèmes signalés
        </h2>
        {loading ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement des problèmes…</p>
        ) : issues.length === 0 ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">Aucun problème signalé.</p>
        ) : (
          <ul className="m-0 grid list-none gap-3 p-0">
            {issues.map(({ intervention, issue }) => (
              <li key={issue.id} className="rounded-2xl border border-[var(--worker-line)] p-4">
                {editingId === issue.id ? (
                  <IssueEditor
                    issue={issue}
                    busy={busy}
                    onCancel={() => setEditingId(null)}
                    onSave={async (input) => {
                      try {
                        await onUpdate(intervention.id, issue.id, input);
                        setEditingId(null);
                      } catch {
                        return;
                      }
                    }}
                  />
                ) : (
                  <div className="grid gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <strong className="text-sm">{issue.title}</strong>
                      <span className="text-xs text-[var(--worker-muted)]">
                        {statusLabels[issue.status]} · {severityLabels[issue.severity]}
                      </span>
                    </div>
                    <p className="m-0 text-xs text-[var(--worker-muted)]">
                      {intervention.title} · {issue.description || 'Aucun détail.'}
                    </p>
                    {intervention.status !== 'COMPLETED' && intervention.status !== 'CANCELLED' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() => setEditingId(issue.id)}
                        >
                          Modifier
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          disabled={busy}
                          onClick={() => {
                            void onDelete(intervention.id, issue.id).catch(() => undefined);
                          }}
                        >
                          Supprimer
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function IssueEditor({
  issue,
  busy,
  onCancel,
  onSave,
}: {
  issue: WorkOrderIssue;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: {
    title: string;
    description: string;
    status: WorkOrderIssueStatus;
    severity: WorkOrderIssueSeverity;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState(issue.title);
  const [description, setDescription] = useState(issue.description ?? '');
  const [status, setStatus] = useState(issue.status);
  const [severity, setSeverity] = useState(issue.severity);

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void onSave({ title: title.trim(), description: description.trim(), status, severity });
      }}
    >
      <FormField className={fieldClass} label="Titre">
        <Input value={title} onChange={(event) => setTitle(event.target.value)} minLength={2} required />
      </FormField>
      <FormField className={fieldClass} label="Description">
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
        />
      </FormField>
      <FormField className={fieldClass} label="Statut">
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value as WorkOrderIssueStatus)}
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField className={fieldClass} label="Urgence">
        <Select
          value={severity}
          onChange={(event) => setSeverity(event.target.value as WorkOrderIssueSeverity)}
        >
          {Object.entries(severityLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" size="sm" disabled={busy || title.trim().length < 2}>
          Enregistrer
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
