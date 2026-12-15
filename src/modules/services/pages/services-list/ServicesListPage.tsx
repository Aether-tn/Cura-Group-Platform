import { useTranslation } from 'react-i18next';
import ServiceCatalogManager from '@/modules/services/components/ServiceCatalogManager';
import '@/modules/identity/pages/admin-dashboard/admin-dashboard.css';

export default function ServicesListPage() {
  const { t } = useTranslation();
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{t('services.list.title')}</h1>
      <ServiceCatalogManager />
    </main>
  );
}
