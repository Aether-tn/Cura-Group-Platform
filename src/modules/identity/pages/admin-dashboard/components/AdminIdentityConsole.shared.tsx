import { useTranslation } from 'react-i18next';
import { adminSecondaryButtonClass } from './adminIdentityStyles';

export function AdminError({ error }: { error: unknown }) {
  if (!error) return null;

  return (
    <p
      className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
      role="alert"
    >
      {error instanceof Error ? error.message : String(error)}
    </p>
  );
}

export function AdminPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  return (
    <nav
      className="flex items-center justify-between gap-3 border-t border-border px-4 py-3"
      aria-label={t('identity.dashboard.admin.access.pagination')}
    >
      <button
        className={adminSecondaryButtonClass}
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('identity.dashboard.admin.access.previous')}
      </button>
      <span className="text-sm text-muted-foreground">
        {t('identity.dashboard.admin.access.page', { page, totalPages })}
      </span>
      <button
        className={adminSecondaryButtonClass}
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('identity.dashboard.admin.access.next')}
      </button>
    </nav>
  );
}
