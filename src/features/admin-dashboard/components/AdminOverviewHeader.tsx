import { ArrowIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { buttonVariants } from '@/components/ui/button';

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
      <header className="admin-dashboard__mobile-header flex items-center justify-between gap-3.5 px-0.5 pt-[3px] pb-0.5 md:hidden">
        <div>
          <p className="mb-[3px] text-[10px] font-bold tracking-[0.08em] text-[#666666] uppercase dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.eyebrow')}
          </p>
          <h1 className="m-0 text-[19px] font-bold tracking-[-0.035em]">
            {t('identity.dashboard.admin.greeting', { name: displayName })}
          </h1>
        </div>
        <div className="admin-dashboard__mobile-profile admin-workspace__mobile-profile flex items-center gap-2 [&_.rounded-md]:max-md:min-h-8 [&_.rounded-md]:max-md:px-1.5 [&_.rounded-md]:max-md:py-1 [&_.rounded-md]:max-md:text-[10px]">
          <LanguageSwitcher />
          <span
            aria-label={displayName}
            className="admin-dashboard__avatar grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e4e4e4] bg-white text-[11px] font-bold text-[#111111] dark:border-[#2e2e2e] dark:bg-[#1a1a1a] dark:text-[#f4f4f4]"
          >
            {initials}
          </span>
        </div>
      </header>

      <header className="admin-dashboard__intro hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div>
          <p className="text-sm font-medium text-[#111111] dark:text-[#f4f4f4]">
            {t('identity.dashboard.admin.eyebrow')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('identity.dashboard.admin.greeting', { name: displayName })}
          </h1>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.description')}
          </p>
        </div>
        <Link
          className={buttonVariants({ variant: 'secondary', className: 'no-underline' })}
          to="/services"
        >
          {t('identity.dashboard.admin.viewServices')}
          <ArrowIcon aria-hidden="true" size={16} />
        </Link>
      </header>
    </>
  );
}
