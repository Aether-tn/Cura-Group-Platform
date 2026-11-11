import { useTranslation } from 'react-i18next';
import { env } from '@/lib/env';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  if (env.IS_PROD) return null;

  return (
    <select
      value={i18n.language}
      onChange={(e) => void i18n.changeLanguage(e.target.value)}
      aria-label={t('common.language')}
      className="rounded-md border border-input bg-background px-2 py-1 text-sm"
    >
      <option value="fr">Français</option>
      <option value="ar">العربية</option>
    </select>
  );
}
