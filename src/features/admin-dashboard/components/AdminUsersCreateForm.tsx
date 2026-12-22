import type { FormEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { AdminError } from './AdminIdentityConsole.shared';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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
    <details
      ref={detailsRef}
      className="admin-users-create rounded-lg border border-[#e5e5e5] max-md:order-3 max-md:border-0 max-md:bg-transparent max-md:open:[&>summary]:mb-2.5 dark:border-[#2e2e2e]"
    >
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold max-md:flex max-md:min-h-[42px] max-md:list-none max-md:items-center max-md:justify-center max-md:rounded-full max-md:bg-[#111111] max-md:px-4 max-md:text-[11px] max-md:font-bold max-md:text-white max-md:[&::-webkit-details-marker]:hidden dark:max-md:bg-[#f4f4f4] dark:max-md:text-[#111111]">
        {t('identity.dashboard.admin.access.inviteUser')}
      </summary>
      <form
        ref={formRef}
        className="grid gap-3 border-t border-[var(--ui-card-border)] p-4 sm:grid-cols-2 max-md:mt-0 max-md:rounded-[14px] max-md:border max-md:bg-[var(--ui-card-bg)]"
        onSubmit={onSubmit}
      >
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.email')}
          labelAsSpan
        >
          <Input name="email"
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
          <Input name="password"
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
          <Input name="phoneNumber" type="tel" autoComplete="tel" />
        </FormField>
        <p className="self-end text-xs text-[#737373] dark:text-[#a3a3a3]">
          {t('identity.dashboard.admin.access.workerTypeImmutable')}
        </p>
        <div className="sm:col-span-2">
          <Button variant="primary" type="submit" disabled={isPending}>
            {isPending
              ? t('identity.dashboard.admin.access.saving')
              : t('identity.dashboard.admin.access.create')}
          </Button>
        </div>
        <div className="sm:col-span-2">
          <AdminError error={error} />
        </div>
      </form>
    </details>
  );
}
