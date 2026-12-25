import { Card } from '@/components/ui/card';
import { statusLabel } from '../workerInterventions';
import type { WorkerIntervention } from '../workerDashboard.types';

export default function WorkerServiceSection({
  service,
  interventions,
  loading,
}: {
  service: string;
  interventions: WorkerIntervention[];
  loading: boolean;
}) {
  return (
    <Card as="section" className="col-span-full grid gap-4 p-5" aria-labelledby="worker-service-title">
      <div>
        <span className="mb-1 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase">
          Votre métier
        </span>
        <h2 id="worker-service-title" className="m-0 text-xl font-[750]">
          {service}
        </h2>
      </div>
      {loading ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement du service…</p>
      ) : interventions.length === 0 ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">
          Aucune intervention de {service.toLocaleLowerCase('fr-FR')} n’est assignée.
        </p>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {interventions.map((intervention) => (
            <li key={intervention.id} className="rounded-2xl border border-[var(--worker-line)] p-4">
              <strong className="block text-sm">{intervention.title}</strong>
              <span className="text-xs text-[var(--worker-muted)]">
                {intervention.propertyName} · {statusLabel(intervention.status)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
