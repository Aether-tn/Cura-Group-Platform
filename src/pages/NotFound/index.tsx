import ErrorPage from '@/components/common/ErrorPage';

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Page introuvable"
      description="La page que vous recherchez n'existe pas ou a été déplacée."
      actions={[
        { label: "Retour à l'accueil", to: '/', variant: 'outline' },
        { label: 'Retour', variant: 'solid' },
      ]}
    />
  );
}
