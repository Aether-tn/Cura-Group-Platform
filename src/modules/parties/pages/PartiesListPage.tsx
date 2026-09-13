import { useTranslation } from 'react-i18next';

export default function PartiesListPage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('parties.list.title')}</h1>;
}
