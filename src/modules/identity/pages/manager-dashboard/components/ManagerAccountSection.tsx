import { UserRound } from 'lucide-react';

export default function ManagerAccountSection({
  managerName,
  email,
}: {
  managerName: string;
  email: string;
}) {
  return (
    <section className="manager-dashboard__panel" id="manager-account">
      <div className="manager-dashboard__section-heading">
        <div>
          <span className="manager-dashboard__eyebrow">Votre espace</span>
          <h2>Compte</h2>
        </div>
        <UserRound size={19} aria-hidden="true" />
      </div>
      <div className="manager-dashboard__account">
        <span className="manager-dashboard__avatar" aria-hidden="true">
          {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
        </span>
        <span>
          <strong>{managerName}</strong>
          <small>{email}</small>
        </span>
      </div>
    </section>
  );
}
