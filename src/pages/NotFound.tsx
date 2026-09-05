import { Link } from 'react-router-dom';
import Button from '../components/ui/button';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <p className="text-xl text-muted-foreground">Page non trouvée</p>
      <Link to="/dashboard">
        <Button>Retour au dashboard</Button>
      </Link>
    </div>
  );
};

export default NotFound;
