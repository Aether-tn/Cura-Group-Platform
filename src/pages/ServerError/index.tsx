import ErrorPage from '@/components/common/ErrorPage';

export default function ServerErrorPage({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorPage
      code="500"
      title="Une erreur est survenue"
      description="Un problème est survenu. Veuillez réessayer dans quelques instants."
      actions={[
        {
          label: 'Réessayer',
          variant: 'outline',
          onClick: onRetry ?? (() => window.location.reload()),
        },
        { label: "Retour à l'accueil", to: '/', variant: 'solid' },
      ]}
    />
  );
}
