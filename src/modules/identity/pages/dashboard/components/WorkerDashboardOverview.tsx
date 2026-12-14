import { ArrowRight, CalendarDays, Check, ClipboardList, Clock3, MapPin } from 'lucide-react';
import type { WorkerDashboardData, WorkerServiceIcon } from '../workerDashboard.types';

export default function WorkerDashboardOverview({
  dashboard,
  displayName,
  date,
  ServiceIcon,
}: {
  dashboard: WorkerDashboardData;
  displayName: string;
  date: string;
  ServiceIcon: WorkerServiceIcon;
}) {
  return (
    <>
      <div className="worker-dashboard__welcome">
        <div>
          <span className="worker-dashboard__welcome-kicker">Votre espace de travail</span>
          <h1>Bonjour, {displayName}</h1>
          <p>Voici le programme de vos interventions du jour.</p>
        </div>
        <span className="worker-dashboard__availability">
          <i aria-hidden="true" /> Disponible
        </span>
      </div>

      <div className="worker-dashboard__dayline">
        <span>
          <CalendarDays size={13} aria-hidden="true" />
          {date}
        </span>
        <span className="worker-dashboard__weather">
          ☀ <strong>28°C</strong> Ensoleillé
        </span>
      </div>

      <section
        className="worker-dashboard__hero"
        aria-labelledby="worker-current-title"
        style={{ backgroundImage: `url("${dashboard.image}")` }}
      >
        <div className="worker-dashboard__hero-top">
          <span className="worker-dashboard__eyebrow">
            <ServiceIcon size={14} aria-hidden="true" />
            Intervention en cours
          </span>
          <span className="worker-dashboard__status">
            <i aria-hidden="true" /> Priorité haute
          </span>
        </div>
        <div className="worker-dashboard__hero-copy">
          <h2 id="worker-current-title">{dashboard.title}</h2>
          <p>
            <MapPin size={13} aria-hidden="true" />
            {dashboard.address}
          </p>
          <p>
            <Clock3 size={13} aria-hidden="true" />
            {dashboard.time}
          </p>
        </div>
        <div className="worker-dashboard__hero-footer">
          <div className="worker-dashboard__progress">
            <span>{dashboard.current}</span>
            <span>2 sur 5 étapes</span>
            <i aria-hidden="true">
              <b />
            </i>
          </div>
          <a className="worker-dashboard__continue" href="#worker-tasks">
            Continuer <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="worker-dashboard__stats" aria-labelledby="worker-stats-title">
        <h2 id="worker-stats-title">Votre journée</h2>
        <div className="worker-dashboard__stat-grid">
          <div className="worker-dashboard__stat worker-dashboard__stat--todo">
            <span className="worker-dashboard__stat-icon">
              <ClipboardList size={17} aria-hidden="true" />
            </span>
            <strong>3</strong>
            <span>À faire</span>
          </div>
          <div className="worker-dashboard__stat worker-dashboard__stat--progress">
            <span className="worker-dashboard__stat-icon">
              <Clock3 size={17} aria-hidden="true" />
            </span>
            <strong>1</strong>
            <span>En cours</span>
          </div>
          <div className="worker-dashboard__stat worker-dashboard__stat--done">
            <span className="worker-dashboard__stat-icon">
              <Check size={17} aria-hidden="true" />
            </span>
            <strong>5</strong>
            <span>Terminées</span>
          </div>
        </div>
      </section>
    </>
  );
}
