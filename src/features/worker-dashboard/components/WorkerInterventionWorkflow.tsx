import { useEffect, useRef, useState } from 'react';
import {
  PhotoIcon,
  CheckIcon,
  BackIcon,
  NextIcon,
  AddressIcon,
  CloseIcon,
  AlertIcon,
} from '@/components/ui/icons';
import type { RefObject } from 'react';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import type { WorkOrderIssueSeverity } from '@/services/workOrders.api';
import { formatInterventionTime, statusLabel } from '../workerInterventions';
import type { WorkerIntervention } from '../workerDashboard.types';

const stages = ['Démarrer', 'Progression', 'Preuves', 'Terminer', 'Suivi', 'Problème'];

const mutedClass = 'm-0 text-[11px] leading-[1.55] text-[var(--worker-muted)]';
const fieldClass = 'grid gap-1.5 text-[11px] font-[650] text-[var(--worker-ink)]';

const issueTypes = ['Équipement', 'Accès', 'Sécurité', 'Client absent', 'Autre'] as const;
const urgencyOptions: Array<{ label: string; severity: WorkOrderIssueSeverity }> = [
  { label: 'Faible', severity: 'LOW' },
  { label: 'Moyenne', severity: 'MEDIUM' },
  { label: 'Urgente', severity: 'HIGH' },
];

interface WorkerInterventionWorkflowProps {
  step: number;
  intervention: WorkerIntervention | null;
  busy: boolean;
  onClose: () => void;
  onStepChange: (step: number) => void;
  onStart: () => Promise<void>;
  onToggleTask: (taskId: string, completed: boolean) => Promise<void>;
  onAddEvidence: (url: string, taskId?: string) => Promise<void>;
  onComplete: () => Promise<void>;
  onReportIssue: (input: {
    title: string;
    description: string;
    severity: WorkOrderIssueSeverity;
  }) => Promise<void>;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export default function WorkerInterventionWorkflow({
  step,
  intervention,
  busy,
  onClose,
  onStepChange,
  onStart,
  onToggleTask,
  onAddEvidence,
  onComplete,
  onReportIssue,
  triggerRef,
}: WorkerInterventionWorkflowProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [evidenceTaskId, setEvidenceTaskId] = useState('');
  const [issueType, setIssueType] = useState<(typeof issueTypes)[number]>('Autre');
  const [issueSeverity, setIssueSeverity] = useState<WorkOrderIssueSeverity>('MEDIUM');
  const [issueDescription, setIssueDescription] = useState('');

  useEffect(() => {
    closeButtonRef.current?.focus();
    const trigger = triggerRef.current;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      trigger?.focus();
    };
  }, [onClose, triggerRef]);

  const isLastStep = step === stages.length - 1;
  const completedTasks = intervention?.tasks.filter((task) => task.status === 'COMPLETED').length ?? 0;
  const totalTasks = intervention?.tasks.filter((task) => task.status !== 'CANCELLED').length ?? 0;
  const openIssues =
    intervention?.issues.filter((issue) => issue.status === 'OPEN' || issue.status === 'IN_PROGRESS') ??
    [];

  async function handlePrimaryAction() {
    if (!intervention) {
      onClose();
      return;
    }

    try {
      if (step === 0 && intervention.status === 'OPEN') {
        await onStart();
        onStepChange(1);
        return;
      }
      if (step === 2 && evidenceUrl.trim()) {
        await onAddEvidence(evidenceUrl.trim(), evidenceTaskId || undefined);
        setEvidenceUrl('');
        onStepChange(3);
        return;
      }
      if (step === 3) {
        await onComplete();
        onStepChange(4);
        return;
      }
      if (isLastStep) {
        if (issueDescription.trim()) {
          await onReportIssue({
            title: issueType,
            description: issueDescription.trim(),
            severity: issueSeverity,
          });
        }
        onClose();
        return;
      }
      onStepChange(step + 1);
    } catch {
      // The dashboard already shows the API error.
    }
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center p-[18px] max-[540px]:p-2.5">
      <Button
        variant="plain"
        className="absolute inset-0 border-0 bg-[rgb(16_26_21_/_62%)] backdrop-blur-[4px]"
        type="button"
        aria-label="Fermer le parcours d’intervention"
        onClick={onClose}
      />
      <Card
        as="section"
        className="relative grid max-h-[min(780px,calc(100dvh-36px))] w-[min(100%,560px)] grid-rows-[auto_auto_auto_minmax(0,1fr)_auto] overflow-hidden bg-[#f7f9f7] max-[540px]:max-h-[calc(100dvh-20px)]"
        id="worker-flow-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worker-flow-title"
        aria-describedby="worker-flow-description"
      >
        <header className="flex items-center justify-between gap-3 px-5 pt-[18px] pb-2 max-[540px]:px-[15px] max-[540px]:pt-[15px]">
          <div>
            <span className="mb-1 block text-[9px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-0.5 max-[540px]:text-[8px]">
              Parcours d’intervention
            </span>
            <h2 id="worker-flow-title" className="m-0 text-xl text-[var(--worker-ink)]">
              {stages[step]}
            </h2>
          </div>
          <Button
            ref={closeButtonRef}
            variant="icon"
            type="button"
            aria-label="Fermer le parcours d’intervention"
            onClick={onClose}
          >
            <CloseIcon size={20} aria-hidden="true" />
          </Button>
        </header>

        <p
          className="m-0 px-5 pb-[9px] text-xs text-[var(--worker-muted)] max-[540px]:px-[15px]"
          id="worker-flow-description"
        >
          Étape {step + 1} sur {stages.length}
        </p>
        <div
          className="mx-5 h-[5px] overflow-hidden rounded-full bg-[#e5ebe7] max-[540px]:mx-[15px]"
          role="progressbar"
          aria-label="Progression du parcours"
          aria-valuemin={1}
          aria-valuemax={stages.length}
          aria-valuenow={step + 1}
        >
          <span
            className="block h-full rounded-[inherit] bg-[var(--worker-accent)] transition-[width] duration-[180ms]"
            style={{ width: `${((step + 1) / stages.length) * 100}%` }}
          />
        </div>

        <div
          className="grid content-start gap-3 overflow-y-auto px-5 py-4 max-[540px]:gap-2.5 max-[540px]:px-[15px] max-[540px]:py-3"
          aria-live="polite"
        >
          {!intervention ? (
            <p className={mutedClass}>Aucune intervention n’est sélectionnée.</p>
          ) : (
            <>
              {step === 0 && (
                <>
                  <Card className="flex items-center gap-2.5 p-3 text-[var(--worker-accent)]">
                    <AddressIcon size={19} aria-hidden="true" />
                    <span className="grid flex-1 gap-1 text-[var(--worker-ink)]">
                      <strong className="text-xs">{intervention.title}</strong>
                      <small className="text-[11px] text-[var(--worker-muted)]">
                        {intervention.number} · {intervention.propertyName}
                      </small>
                    </span>
                    <span className="rounded-full bg-[var(--worker-tint)] px-2 py-[5px] text-[10px] font-bold whitespace-nowrap text-[var(--worker-accent-dark)]">
                      {statusLabel(intervention.status)}
                    </span>
                  </Card>
                  <Card className="grid gap-2 p-3">
                    <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                      Adresse
                      <strong className="text-right font-[650] text-[var(--worker-ink)]">
                        {intervention.address}
                      </strong>
                    </span>
                    <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                      Horaire
                      <strong className="text-right font-[650] text-[var(--worker-ink)]">
                        {formatInterventionTime(
                          intervention.scheduledStartAt,
                          intervention.scheduledEndAt
                        )}
                      </strong>
                    </span>
                    <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                      Statut
                      <strong className="text-right font-[650] text-[var(--worker-ink)]">
                        {statusLabel(intervention.status)}
                      </strong>
                    </span>
                  </Card>
                  <WorkerTaskList intervention={intervention} busy={busy} onToggleTask={onToggleTask} />
                  {intervention.description && <p className={mutedClass}>{intervention.description}</p>}
                </>
              )}
              {step === 1 && (
                <>
                  <Card className="grid grid-cols-[1fr_auto] gap-2 p-3 text-xs text-[var(--worker-ink)]">
                    <strong>Progression</strong>
                    <span>
                      {completedTasks} / {totalTasks}
                    </span>
                    <div className="col-span-full h-[5px] overflow-hidden rounded-full bg-[#e5ebe7]">
                      <span
                        className="block h-full rounded-[inherit] bg-[var(--worker-accent)] transition-[width] duration-[180ms]"
                        style={{
                          width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </Card>
                  <WorkerTaskList intervention={intervention} busy={busy} onToggleTask={onToggleTask} />
                  <div className={`${mutedClass} rounded-[11px] bg-[var(--worker-tint)] p-[11px]`}>
                    Cochez les tâches réalisées, puis continuez l’intervention.
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <h3 className="m-0 flex items-center gap-2 text-sm text-[var(--worker-ink)]">
                    <PhotoIcon size={18} aria-hidden="true" /> Ajouter une preuve
                  </h3>
                  <p className={mutedClass}>
                    La preuve est enregistrée avec un lien HTTPS vers la photo.
                  </p>
                  <FormField className={fieldClass} label="Lien de la preuve">
                    <Input
                      value={evidenceUrl}
                      onChange={(event) => setEvidenceUrl(event.target.value)}
                      placeholder="https://..."
                    />
                  </FormField>
                  <FormField className={fieldClass} label="Tâche concernée">
                    <Select
                      value={evidenceTaskId}
                      onChange={(event) => setEvidenceTaskId(event.target.value)}
                    >
                      <option value="">Intervention complète</option>
                      {intervention.tasks.map((task) => (
                        <option key={task.id} value={task.id}>
                          {task.title}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  {intervention.evidence.length > 0 && (
                    <ul className="m-0 grid list-none gap-1 p-0 text-[11px] text-[var(--worker-muted)]">
                      {intervention.evidence.map((item) => (
                        <li key={item.id}>{item.url}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
              {step === 3 && (
                <>
                  <Card className="grid justify-items-center gap-[7px] p-3 text-[var(--worker-accent)]">
                    <CheckIcon size={32} aria-hidden="true" />
                    <strong className="text-sm text-[var(--worker-ink)]">
                      {completedTasks} / {totalTasks} tâches terminées
                    </strong>
                  </Card>
                  <Card className="grid gap-2 p-3">
                    <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                      Preuves
                      <strong className="text-right font-[650] text-[var(--worker-ink)]">
                        {intervention.evidence.length}
                      </strong>
                    </span>
                    <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                      Problèmes ouverts
                      <strong className="text-right font-[650] text-[var(--worker-ink)]">
                        {openIssues.length === 0 ? 'Aucun' : openIssues.length}
                      </strong>
                    </span>
                  </Card>
                  <div className={`${mutedClass} rounded-[11px] bg-[var(--worker-tint)] p-[11px]`}>
                    Toutes les tâches doivent être terminées et les problèmes ouverts résolus avant
                    la clôture.
                  </div>
                </>
              )}
              {step === 4 && (
                <>
                  <Card className="grid justify-items-start gap-2 p-3">
                    <strong className="text-[var(--worker-ink)]">Suivi de l’intervention</strong>
                    <p className="m-0 text-[12px] text-[var(--worker-muted)]">
                      {intervention.status === 'COMPLETED'
                        ? 'L’intervention est terminée.'
                        : 'L’intervention reste ouverte tant que les tâches ou les problèmes ne sont pas clos.'}
                    </p>
                  </Card>
                  {openIssues.map((issue) => (
                    <Card key={issue.id} className="grid gap-1 p-3">
                      <strong className="text-xs text-[var(--worker-ink)]">{issue.title}</strong>
                      <p className="m-0 text-[11px] text-[var(--worker-muted)]">
                        {issue.description || 'Aucun détail.'}
                      </p>
                    </Card>
                  ))}
                </>
              )}
              {step === 5 && (
                <>
                  <h3 className="m-0 flex items-center gap-2 text-sm text-[var(--worker-ink)]">
                    <AlertIcon size={18} aria-hidden="true" /> Signaler un problème
                  </h3>
                  <fieldset className="m-0 flex flex-wrap gap-[7px] border-0 p-0">
                    <legend className="mb-[7px] w-full text-[11px] font-bold text-[var(--worker-ink)]">
                      Type de problème
                    </legend>
                    {issueTypes.map((choice) => (
                      <label
                        key={choice}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--worker-line)] bg-[var(--worker-surface)] px-[9px] py-1.5 text-[10px] text-[var(--worker-muted)]"
                      >
                        <Input
                          type="radio"
                          name="problem-type"
                          value={choice}
                          checked={issueType === choice}
                          onChange={() => setIssueType(choice)}
                          className="accent-[var(--worker-accent)]"
                        />
                        {choice}
                      </label>
                    ))}
                  </fieldset>
                  <fieldset className="m-0 flex flex-wrap gap-[7px] border-0 p-0">
                    <legend className="mb-[7px] w-full text-[11px] font-bold text-[var(--worker-ink)]">
                      Urgence
                    </legend>
                    {urgencyOptions.map((choice) => (
                      <label
                        key={choice.label}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--worker-line)] bg-[var(--worker-surface)] px-[9px] py-1.5 text-[10px] text-[var(--worker-muted)]"
                      >
                        <Input
                          type="radio"
                          name="problem-urgency"
                          value={choice.label}
                          checked={issueSeverity === choice.severity}
                          onChange={() => setIssueSeverity(choice.severity)}
                          className="accent-[var(--worker-accent)]"
                        />
                        {choice.label}
                      </label>
                    ))}
                  </fieldset>
                  <FormField className={fieldClass} label="Description">
                    <Textarea
                      value={issueDescription}
                      onChange={(event) => setIssueDescription(event.target.value)}
                      placeholder="Décrivez le problème..."
                      rows={3}
                    />
                  </FormField>
                </>
              )}
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-[var(--worker-line)] bg-[var(--worker-surface)] px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] max-[540px]:px-[15px]">
          <Button
            variant="secondary"
            type="button"
            disabled={step === 0 || busy}
            onClick={() => onStepChange(step - 1)}
          >
            <BackIcon size={17} aria-hidden="true" />
            Précédent
          </Button>
          <Button variant="primary" type="button" disabled={busy} onClick={() => void handlePrimaryAction()}>
            {isLastStep
              ? 'Terminer'
              : step === 3
                ? 'Terminer l’intervention'
                : step === 0 && intervention?.status === 'OPEN'
                  ? 'Démarrer'
                  : 'Continuer'}
            {!isLastStep && <NextIcon size={17} aria-hidden="true" />}
          </Button>
        </footer>
      </Card>
    </div>
  );
}

function WorkerTaskList({
  intervention,
  busy,
  onToggleTask,
}: {
  intervention: WorkerIntervention;
  busy: boolean;
  onToggleTask: (taskId: string, completed: boolean) => Promise<void>;
}) {
  if (intervention.tasks.length === 0) {
    return <p className={mutedClass}>Aucune tâche sur cette intervention.</p>;
  }

  return (
    <Card as="ul" className="m-0 grid list-none gap-0 p-3">
      {intervention.tasks.map((task) => {
        const completed = task.status === 'COMPLETED';
        return (
          <li key={task.id} className="flex min-h-[34px] items-center gap-2 text-[11px] text-[var(--worker-ink)]">
            <Button
              type="button"
              variant="plain"
              className="h-auto min-h-0 border-0 bg-transparent p-0"
              disabled={busy || task.status === 'CANCELLED' || intervention.status === 'COMPLETED'}
              aria-pressed={completed}
              aria-label={`${completed ? 'Rouvrir' : 'Terminer'} ${task.title}`}
              onClick={() => void onToggleTask(task.id, !completed)}
            >
              {completed ? (
                <CheckIcon size={17} aria-hidden="true" className="text-[var(--worker-accent)]" />
              ) : (
                <span
                  aria-hidden="true"
                  className="block h-[17px] w-[17px] rounded-full border border-[#d5ded8]"
                />
              )}
            </Button>
            {task.title}
          </li>
        );
      })}
    </Card>
  );
}
