import { useTranslation } from 'react-i18next';

export default function RegisterPage() {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-semibold">{t('identity.register.title')}</h1>;
}
