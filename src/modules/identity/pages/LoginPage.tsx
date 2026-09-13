import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('identity.login.title')}</h1>;
}
