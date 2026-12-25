import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatInterventionTime, statusLabel } from '../workerInterventions';
import type { WorkerIntervention } from '../workerDashboard.types';

export default function WorkerInterventionListSection({
  title,
  eyebrow,
  interventions,
  loading,
  emptyLabel,
  onOpen,
}: {
  title: string;
  eyebrow: string;
  interventions: WorkerIntervention[];
  loading: boolean;
  emptyLabel: string;
  onOpen: (id: string) => void;
}) {
  return (
    <Card as="section" className="col-span-full grid gap-4 p-5" aria-labelledby="worker-list-title">
      <div>
        <span className="mb-1 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase">
          {eyebrow}
        </span>
        <h2 id="worker-list-title" className="m-0 text-xl font-[750]">
          {title}
        </h2>
      </div>
      {loading ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement des interventions…</p>
      ) : interventions.length === 0 ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">{emptyLabel}</p>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {interventions.map((intervention) => (
            <li
              key={intervention.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--worker-line)] p-4"
            >
              <span className="grid gap-1">
                <strong className="text-sm">{intervention.title}</strong>
                <span className="text-xs text-[var(--worker-muted)]">
                  {intervention.propertyName} ·{' '}
                  {formatInterventionTime(intervention.scheduledStartAt, intervention.scheduledEndAt)} ·{' '}
                  {statusLabel(intervention.status)}
                </span>
              </span>
              <Button type="button" variant="secondary" size="sm" onClick={() => onOpen(intervention.id)}>
                Ouvrir
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
