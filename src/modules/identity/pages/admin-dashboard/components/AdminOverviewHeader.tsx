import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';

export default function AdminOverviewHeader({
  displayName,
  initials,
}: {
  displayName: string;
  initials: string;
}) {
  const { t } = useTranslation();

  return (
    <>
      <header className="admin-dashboard__mobile-header md:hidden">
        <div>
          <p>{t('identity.dashboard.admin.eyebrow')}</p>
          <h1>{t('identity.dashboard.admin.greeting', { name: displayName })}</h1>
        </div>
        <div className="admin-dashboard__mobile-profile">
          <LanguageSwitcher />
          <span aria-label={displayName} className="admin-dashboard__avatar">
            {initials}
          </span>
        </div>
      </header>

      <header className="admin-dashboard__intro hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div>
          <p className="text-sm font-medium text-primary">
            {t('identity.dashboard.admin.eyebrow')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('identity.dashboard.admin.greeting', { name: displayName })}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('identity.dashboard.admin.description')}
          </p>
        </div>
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          to="/services"
        >
          {t('identity.dashboard.admin.viewServices')}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </header>
    </>
  );
}
