import { useTranslation } from 'react-i18next';

export default function PropertiesListPage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('properties.list.title')}</h1>;
}
