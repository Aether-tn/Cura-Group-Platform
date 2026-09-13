import { useTranslation } from 'react-i18next';

export default function HomePage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('identity.home.title')}</h1>;
}
