import { Select } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { env } from '@/lib/env';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  if (env.IS_PROD) return null;

  return (
    <Select
      value={i18n.language}
      onChange={(e) => void i18n.changeLanguage(e.target.value)}
      aria-label={t('common.language')}
      inputSize="sm" className="w-auto"
    >
      <option value="fr">Français</option>
      <option value="ar">العربية</option>
    </Select>
  );
}
