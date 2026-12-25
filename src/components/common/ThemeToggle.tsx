import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <Button
      variant={compact ? 'icon' : 'secondary'}
      type="button"
      role="switch"
      aria-checked={isDarkMode}
      aria-label={t('common.darkMode')}
      onClick={() => toggleTheme()}
    >
      {isDarkMode ? <SunIcon size={16} aria-hidden="true" /> : <MoonIcon size={16} aria-hidden="true" />}
      {compact ? null : <span>{t('common.darkMode')}</span>}
    </Button>
  );
}
