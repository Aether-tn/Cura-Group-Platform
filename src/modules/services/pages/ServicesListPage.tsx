import { useTranslation } from 'react-i18next';

export default function ServicesListPage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('services.list.title')}</h1>;
}
