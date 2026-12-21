import { ArrowRight, Camera, Check, ChevronRight, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WorkerDashboardData, WorkerServiceIcon } from '../workerDashboard.types';

export default function WorkerDashboardActivity({
  dashboard,
  ServiceIcon,
}: {
  dashboard: WorkerDashboardData;
  ServiceIcon: WorkerServiceIcon;
}) {
  return (
    <>
      <section
        className="worker-dashboard__card worker-dashboard__tasks"
        id="worker-tasks"
        aria-labelledby="worker-tasks-title"
      >
        <div className="worker-dashboard__section-heading">
          <div>
            <span className="worker-dashboard__section-kicker">Votre planning</span>
            <h2 id="worker-tasks-title">Mes interventions</h2>
          </div>
          <a href="#worker-planning">
            Voir tout <ChevronRight size={15} />
          </a>
        </div>
        <ul className="worker-dashboard__task-list">
          {dashboard.tasks.map((task) => {
            const statusClass =
              task.status === 'Terminée'
                ? 'done'
                : task.status === 'En cours'
                  ? 'progress'
                  : 'todo';
            return (
              <li key={task.title}>
                <span className="worker-dashboard__task-time">{task.time}</span>
                <span
                  className={`worker-dashboard__task-marker worker-dashboard__task-marker--${statusClass}`}
                  aria-hidden="true"
                />
                <span className="worker-dashboard__task-copy">
                  <strong>{task.title}</strong>
                </span>
                <span
                  className={`worker-dashboard__task-status worker-dashboard__task-status--${statusClass}`}
                >
                  {task.status}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        className="worker-dashboard__card worker-dashboard__activity"
        id="worker-planning"
        aria-labelledby="worker-activity-title"
      >
        <div className="worker-dashboard__section-heading">
          <div>
            <span className="worker-dashboard__section-kicker">Suivi</span>
            <h2 id="worker-activity-title">Activité récente</h2>
          </div>
          <span className="worker-dashboard__activity-count">Aujourd’hui</span>
        </div>
        <ul className="worker-dashboard__activity-list">
          <li>
            <span className="worker-dashboard__activity-icon">
              <Camera size={13} aria-hidden="true" />
            </span>
            <span>
              <strong>Preuve ajoutée</strong>
              <small>{dashboard.current}</small>
            </span>
            <time>13:02</time>
          </li>
          <li>
            <span className="worker-dashboard__activity-icon">
              <Check size={13} aria-hidden="true" />
            </span>
            <span>
              <strong>Tâche terminée</strong>
              <small>{dashboard.tasks[0].title}</small>
            </span>
            <time>13:10</time>
          </li>
          <li>
            <span className="worker-dashboard__activity-icon">
              <ServiceIcon size={13} aria-hidden="true" />
            </span>
            <span>
              <strong>Intervention démarrée</strong>
              <small>{dashboard.service}</small>
            </span>
            <time>12:00</time>
          </li>
        </ul>
      </section>

      <section className="worker-dashboard__quick-actions" aria-labelledby="worker-actions-title">
        <div>
          <span className="worker-dashboard__section-kicker">Besoin d’agir ?</span>
          <h2 id="worker-actions-title">Actions rapides</h2>
        </div>
        <a className="worker-dashboard__report" href="#worker-help">
          <CircleAlert size={14} aria-hidden="true" />
          Signaler un problème
        </a>
        <a className="worker-dashboard__proof" href="#worker-tasks">
          <Camera size={14} aria-hidden="true" />
          Ajouter une preuve
        </a>
      </section>

      <section
        className="worker-dashboard__help"
        id="worker-help"
        aria-labelledby="worker-help-title"
      >
        <div>
          <span className="worker-dashboard__help-icon">
            <CircleAlert size={17} aria-hidden="true" />
          </span>
          <h2 id="worker-help-title">Besoin d’aide ?</h2>
          <p>En cas de problème ou d’urgence, contactez votre responsable.</p>
        </div>
        <Link to="/profile">
          Contacter <ArrowRight size={14} />
        </Link>
      </section>
    </>
  );
}
