import { useTranslation } from 'react-i18next';
import AdminUsersPanel from './AdminUsersPanel';
import {
  adminSectionDescriptionClass,
  adminSectionHeaderClass,
  adminSectionPageClass,
  adminSectionTitleClass,
} from './adminIdentityStyles';

export default function AdminUsersSection({
  createUserRequestId,
  initialSelectedUserId,
}: {
  createUserRequestId: number;
  initialSelectedUserId?: string;
}) {
  const { t } = useTranslation();

  return (
    <section className={adminSectionPageClass}>
      <header className={adminSectionHeaderClass}>
        <h2 className={adminSectionTitleClass}>{t('identity.dashboard.admin.access.users')}</h2>
        <p className={adminSectionDescriptionClass}>
          {t('identity.dashboard.admin.access.usersDescription')}
        </p>
      </header>
      <AdminUsersPanel
        createUserRequestId={createUserRequestId}
        initialSelectedUserId={initialSelectedUserId}
      />
    </section>
  );
}
