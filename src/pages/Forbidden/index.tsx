import ErrorPage from '@/components/common/ErrorPage';

export default function ForbiddenPage() {
  return (
    <ErrorPage
      code="403"
      title="Accès refusé"
      description="Vous n'avez pas les droits nécessaires pour accéder à cette page."
      actions={[
        { label: "Retour à l'accueil", to: '/', variant: 'outline' },
        { label: 'Retour', variant: 'solid' },
      ]}
    />
  );
}
