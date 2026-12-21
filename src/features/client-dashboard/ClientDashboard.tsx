import { useTranslation } from 'react-i18next';

export default function ClientDashboard() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('identity.dashboard.title')}</h1>;
}
