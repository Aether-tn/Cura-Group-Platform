import { useTranslation } from 'react-i18next';

export default function ProfilePage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('identity.profile.title')}</h1>;
}
