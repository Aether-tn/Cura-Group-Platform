import type { ReactNode } from 'react';
import ErrorPage from '@/components/common/ErrorPage';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export default function OfflineGuard({ children }: { children: ReactNode }) {
  const isOnline = useOnlineStatus();

  if (!isOnline) {
    return (
      <ErrorPage
        code="Oups"
        title="Pas de connexion internet"
        description="Vérifiez votre connexion et réessayez."
        actions={[
          {
            label: 'Réessayer',
            variant: 'solid',
            onClick: () => window.location.reload(),
          },
        ]}
      />
    );
  }

  return children;
}
