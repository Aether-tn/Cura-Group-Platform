import { useTranslation } from 'react-i18next';

const clients = ['Client Jardinage', 'Client Piscine', 'Client Résidence'];

export default function PartiesListPage() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t('parties.list.title')}</h1>
        <span className="text-sm text-muted-foreground">{clients.length} clients</span>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {clients.map((client) => (
          <li key={client} className="flex min-h-16 items-center gap-3 px-4 py-3">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
            >
              {client.slice(7, 9).toLocaleUpperCase('fr-FR')}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{client}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
