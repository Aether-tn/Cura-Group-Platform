import { CalendarDays } from 'lucide-react';

export default function ManagerDashboardWelcome({ managerName }: { managerName: string }) {
  return (
    <div className="manager-dashboard__welcome">
      <div>
        <span className="manager-dashboard__eyebrow">Vue d’ensemble</span>
        <h1>Bonjour, {managerName}</h1>
        <p>Organisez les interventions et suivez leur avancement.</p>
      </div>
      <span className="manager-dashboard__date">
        <CalendarDays size={15} aria-hidden="true" />
        {new Intl.DateTimeFormat('fr-FR', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
        }).format(new Date())}
      </span>
    </div>
  );
}
