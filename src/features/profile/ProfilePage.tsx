import { Card } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { identityAdminApi } from '@/services/identityAdmin.api';

export default function ProfilePage() {
  const { t } = useTranslation();
  const profileQuery = useQuery({
    queryKey: ['identity', 'users', 'me'],
    queryFn: identityAdminApi.getCurrentUser,
  });

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold">{t('identity.profile.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('identity.profile.description')}</p>
      </header>

      {profileQuery.isPending ? (
        <p role="status" className="rounded-lg border border-border bg-card p-5 text-sm">
          {t('identity.profile.loading')}
        </p>
      ) : profileQuery.isError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive"
        >
          {profileQuery.error instanceof Error
            ? profileQuery.error.message
            : t('identity.profile.loadError')}
        </p>
      ) : (
        <Card as="section" className="p-5">
          <dl className="grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">{t('identity.profile.email')}</dt>
              <dd className="mt-1 break-all font-medium">{profileQuery.data.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">{t('identity.profile.phoneNumber')}</dt>
              <dd className="mt-1 font-medium">
                {profileQuery.data.phoneNumber || t('identity.profile.notProvided')}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">{t('identity.profile.workerType')}</dt>
              <dd className="mt-1 font-medium">
                {profileQuery.data.workerType?.label ??
                  profileQuery.data.workerType?.code ??
                  t('identity.profile.notProvided')}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">{t('identity.profile.status')}</dt>
              <dd className="mt-1 font-medium">
                {t(
                  profileQuery.data.isActive
                    ? 'identity.profile.active'
                    : 'identity.profile.inactive'
                )}
              </dd>
            </div>
          </dl>
        </Card>
      )}
    </main>
  );
}
