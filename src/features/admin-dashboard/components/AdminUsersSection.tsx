import { useTranslation } from 'react-i18next';
import AdminUsersPanel from './AdminUsersPanel';

export default function AdminUsersSection({
  createUserRequestId,
  initialSelectedUserId,
}: {
  createUserRequestId: number;
  initialSelectedUserId?: string;
}) {
  const { t } = useTranslation();

  return (
    <section className="admin-section-page">
      <header>
        <h2>{t('identity.dashboard.admin.access.users')}</h2>
        <p>{t('identity.dashboard.admin.access.usersDescription')}</p>
      </header>
      <AdminUsersPanel
        createUserRequestId={createUserRequestId}
        initialSelectedUserId={initialSelectedUserId}
      />
    </section>
  );
}
