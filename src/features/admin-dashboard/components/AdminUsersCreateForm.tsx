import type { FormEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { AdminError } from './AdminIdentityConsole.shared';
import { adminButtonClass, adminInputClass } from './adminIdentityStyles';
import FormField from '@/components/ui/FormField';

export default function AdminUsersCreateForm({
  detailsRef,
  formRef,
  isPending,
  error,
  onSubmit,
}: {
  detailsRef: RefObject<HTMLDetailsElement | null>;
  formRef: RefObject<HTMLFormElement | null>;
  isPending: boolean;
  error: unknown;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const { t } = useTranslation();

  return (
    <details ref={detailsRef} className="admin-users-create rounded-lg border border-border">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
        {t('identity.dashboard.admin.access.inviteUser')}
      </summary>
      <form
        ref={formRef}
        className="grid gap-3 border-t border-border p-4 sm:grid-cols-2"
        onSubmit={onSubmit}
      >
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.email')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
          />
        </FormField>
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.password')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </FormField>
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.phone')}
          labelAsSpan
        >
          <input className={adminInputClass} name="phoneNumber" type="tel" autoComplete="tel" />
        </FormField>
        <p className="self-end text-xs text-muted-foreground">
          {t('identity.dashboard.admin.access.workerTypeImmutable')}
        </p>
        <div className="sm:col-span-2">
          <button className={adminButtonClass} type="submit" disabled={isPending}>
            {isPending
              ? t('identity.dashboard.admin.access.saving')
              : t('identity.dashboard.admin.access.create')}
          </button>
        </div>
        <div className="sm:col-span-2">
          <AdminError error={error} />
        </div>
      </form>
    </details>
  );
}
