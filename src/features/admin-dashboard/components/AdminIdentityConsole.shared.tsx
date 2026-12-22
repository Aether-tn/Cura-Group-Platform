import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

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
      className="flex items-center justify-between gap-3 border-t border-[#e5e5e5] px-4 py-3 max-md:border-t-0 max-md:px-2.5 max-md:py-2 dark:border-[#2e2e2e]"
      aria-label={t('identity.dashboard.admin.access.pagination')}
    >
      <Button
        variant="secondary"
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('identity.dashboard.admin.access.previous')}
      </Button>
      <span className="text-sm text-[#737373] dark:text-[#a3a3a3]">
        {t('identity.dashboard.admin.access.page', { page, totalPages })}
      </span>
      <Button
        variant="secondary"
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('identity.dashboard.admin.access.next')}
      </Button>
    </nav>
  );
}
