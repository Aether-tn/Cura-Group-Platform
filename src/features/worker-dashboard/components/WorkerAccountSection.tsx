import { Card } from '@/components/ui/card';
import type { User } from '@/types/auth';

export default function WorkerAccountSection({
  user,
  displayName,
  service,
}: {
  user: User | null;
  displayName: string;
  service: string;
}) {
  return (
    <Card as="section" className="col-span-full grid gap-4 p-5" aria-labelledby="worker-account-title">
      <div>
        <span className="mb-1 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase">
          Votre espace
        </span>
        <h2 id="worker-account-title" className="m-0 text-xl font-[750]">
          Compte
        </h2>
      </div>
      <dl className="m-0 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-[var(--worker-muted)]">Nom</dt>
          <dd className="m-0 mt-1 font-[650]">{displayName}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--worker-muted)]">E-mail</dt>
          <dd className="m-0 mt-1 break-all font-[650]">{user?.email ?? 'Non renseigné'}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--worker-muted)]">Téléphone</dt>
          <dd className="m-0 mt-1 font-[650]">{user?.phoneNumber || 'Non renseigné'}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--worker-muted)]">Service</dt>
          <dd className="m-0 mt-1 font-[650]">{service}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--worker-muted)]">Type</dt>
          <dd className="m-0 mt-1 font-[650]">
            {user?.workerType?.label ?? user?.workerType?.code ?? 'Non renseigné'}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
