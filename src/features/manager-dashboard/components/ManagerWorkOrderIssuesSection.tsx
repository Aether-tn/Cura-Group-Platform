import { useState, type FormEvent } from 'react';
import { AlertIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type {
  WorkOrderIssue,
  WorkOrderIssueSeverity,
  WorkOrderIssueStatus,
  WorkOrderTask,
} from '@/services/workOrders.api';

const fieldClass =
  'grid gap-1.5 text-[11px] font-bold tracking-[0.01em] text-[#171717] dark:text-[#f4f4f4] [&_small]:font-normal [&_small]:leading-5 [&_small]:text-[#737373] dark:[&_small]:text-[#a3a3a3]';
const emptyStateClass =
  'm-0 rounded-[14px] border border-dashed border-[#e5e5e5] bg-[#fafafa] px-4 py-6 text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:bg-[#141414] dark:text-[#a3a3a3]';
const mutedClass = 'm-0 text-[12px] leading-5 text-[#737373] dark:text-[#a3a3a3]';
const errorClass = 'm-0 text-[12px] leading-5 text-[#dc2626]';
const sectionClass =
  'manager-work-orders__section grid gap-3 rounded-[16px] border border-[#ececec] bg-white p-4 shadow-[0_1px_2px_rgb(17_17_17_/_4%)] dark:border-[#2e2e2e] dark:bg-[#1a1a1a]';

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

export default function ManagerWorkOrderIssuesSection({
  issues,
  tasks,
  loading,
  errorMessage,
  canMutate,
  busy,
  actionError,
  onCreate,
  onUpdate,
  onDelete,
}: {
  issues: WorkOrderIssue[];
  tasks: WorkOrderTask[];
  loading: boolean;
  errorMessage: string | null;
  canMutate: boolean;
  busy: boolean;
  actionError: string | null;
  onCreate: (input: {
    title: string;
    description: string;
    taskId: string;
    severity: WorkOrderIssueSeverity;
  }) => Promise<void>;
  onUpdate: (
    issueId: string,
    input: {
      title: string;
      description: string;
      taskId: string;
      status: WorkOrderIssueStatus;
      severity: WorkOrderIssueSeverity;
    }
  ) => Promise<void>;
  onDelete: (issueId: string) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskId, setTaskId] = useState('');
  const [severity, setSeverity] = useState<WorkOrderIssueSeverity>('MEDIUM');
  const [editingIssueId, setEditingIssueId] = useState('');

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim(),
        taskId,
        severity,
      });
      setTitle('');
      setDescription('');
      setTaskId('');
      setSeverity('MEDIUM');
    } catch {
      return;
    }
  }

  return (
    <div className={sectionClass}>
      <h3 className="m-0 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f4f4f4]">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
          <AlertIcon size={16} aria-hidden="true" />
        </span>
        Problèmes
      </h3>
      {loading ? (
        <p className={mutedClass}>Chargement des problèmes…</p>
      ) : issues.length ? (
        <ul className="m-0 grid list-none gap-2 p-0">
          {issues.map((issue) => (
            <li
              className="grid gap-2.5 rounded-[12px] border border-[#ececec] bg-[#fafafa] p-3 text-[12px] dark:border-[#2e2e2e] dark:bg-[#141414]"
              key={issue.id}
            >
              {editingIssueId === issue.id ? (
                <IssueEditor
                  issue={issue}
                  tasks={tasks}
                  busy={busy}
                  onCancel={() => setEditingIssueId('')}
                  onSave={async (input) => {
                    await onUpdate(issue.id, input);
                    setEditingIssueId('');
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <strong>{issue.title}</strong>
                    <small className="text-[#737373] dark:text-[#a3a3a3]">
                      {statusLabels[issue.status]} · {severityLabels[issue.severity]}
                    </small>
                  </div>
                  <p className={mutedClass}>{issue.description || 'Aucun détail.'}</p>
                  {issue.taskId && (
                    <small className="text-[#737373] dark:text-[#a3a3a3]">
                      {tasks.find((task) => task.id === issue.taskId)?.title ?? 'Tâche liée'}
                    </small>
                  )}
                  {canMutate && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        type="button"
                        disabled={busy}
                        onClick={() => setEditingIssueId(issue.id)}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Supprimer le problème « ${issue.title} » ?`)) {
                            void onDelete(issue.id);
                          }
                        }}
                      >
                        Supprimer
                      </Button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className={emptyStateClass}>Aucun problème signalé.</p>
      )}
      {errorMessage && (
        <p className={errorClass} role="alert">
          {errorMessage}
        </p>
      )}
      {canMutate && (
        <form className="grid gap-2.5" onSubmit={(event) => void submitCreate(event)}>
          <FormField className={fieldClass} label="Titre du problème">
            <Input
              required
              minLength={2}
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex. Portail bloqué"
            />
          </FormField>
          <FormField className={fieldClass} label="Description du problème">
            <Textarea
              className="resize-y"
              maxLength={1000}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Précisions utiles pour l’équipe"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-2.5 max-[760px]:grid-cols-1">
            <FormField className={fieldClass} label="Tâche concernée">
              <Select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
                <option value="">Ordre complet</option>
                {tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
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
          </div>
          <Button
            variant="primary"
            size="sm"
            className="max-[760px]:w-full"
            type="submit"
            disabled={busy || title.trim().length < 2}
          >
            {busy ? 'Ajout…' : 'Ajouter le problème'}
          </Button>
        </form>
      )}
      {actionError && (
        <p className={errorClass} role="alert">
          {actionError}
        </p>
      )}
    </div>
  );
}

function IssueEditor({
  issue,
  tasks,
  busy,
  onCancel,
  onSave,
}: {
  issue: WorkOrderIssue;
  tasks: WorkOrderTask[];
  busy: boolean;
  onCancel: () => void;
  onSave: (input: {
    title: string;
    description: string;
    taskId: string;
    status: WorkOrderIssueStatus;
    severity: WorkOrderIssueSeverity;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState(issue.title);
  const [description, setDescription] = useState(issue.description ?? '');
  const [taskId, setTaskId] = useState(issue.taskId ?? '');
  const [status, setStatus] = useState(issue.status);
  const [severity, setSeverity] = useState(issue.severity);

  return (
    <form
      className="grid gap-2.5"
      onSubmit={(event) => {
        event.preventDefault();
        void onSave({
          title: title.trim(),
          description: description.trim(),
          taskId,
          status,
          severity,
        }).catch(() => undefined);
      }}
    >
      <FormField className={fieldClass} label="Titre du problème">
        <Input
          required
          minLength={2}
          maxLength={150}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </FormField>
      <FormField className={fieldClass} label="Description du problème">
        <Textarea
          className="resize-y"
          maxLength={1000}
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-2.5 max-[760px]:grid-cols-1">
        <FormField className={fieldClass} label="Tâche concernée">
          <Select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
            <option value="">Ordre complet</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </Select>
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
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          size="sm"
          type="submit"
          disabled={busy || title.trim().length < 2}
        >
          Enregistrer
        </Button>
        <Button variant="secondary" size="sm" type="button" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
