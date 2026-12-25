import { Card } from '@/components/ui/card';
import type { WorkerIntervention } from '../workerDashboard.types';

export default function WorkerPropertiesSection({
  interventions,
  loading,
}: {
  interventions: WorkerIntervention[];
  loading: boolean;
}) {
  const properties = Array.from(
    new Map(
      interventions.map((intervention) => [
        intervention.propertyName,
        { name: intervention.propertyName, address: intervention.address },
      ])
    ).values()
  );

  return (
    <Card as="section" className="col-span-full grid gap-4 p-5" aria-labelledby="worker-properties-title">
      <div>
        <span className="mb-1 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase">
          Vos lieux
        </span>
        <h2 id="worker-properties-title" className="m-0 text-xl font-[750]">
          Biens
        </h2>
      </div>
      {loading ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement des biens…</p>
      ) : properties.length === 0 ? (
        <p className="m-0 text-sm text-[var(--worker-muted)]">Aucun bien n’est lié à vos interventions.</p>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {properties.map((property) => (
            <li key={property.name} className="rounded-2xl border border-[var(--worker-line)] p-4">
              <strong className="block text-sm">{property.name}</strong>
              <span className="text-xs text-[var(--worker-muted)]">{property.address}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
