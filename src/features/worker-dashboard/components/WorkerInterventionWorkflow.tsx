import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ImagePlus,
  MapPin,
  Plus,
  X,
} from 'lucide-react';
import type { RefObject } from 'react';
import FormField from '@/components/ui/FormField';

const stages = ['Démarrer', 'Progression', 'Preuves', 'Terminer', 'Validation', 'Problème'];

interface WorkerInterventionWorkflowProps {
  step: number;
  onClose: () => void;
  onStepChange: (step: number) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export default function WorkerInterventionWorkflow({
  step,
  onClose,
  onStepChange,
  triggerRef,
}: WorkerInterventionWorkflowProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const trigger = triggerRef.current;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      trigger?.focus();
    };
  }, [onClose, triggerRef]);

  const isLastStep = step === stages.length - 1;

  return (
    <div className="worker-flow-overlay">
      <button
        className="worker-flow-overlay__backdrop"
        type="button"
        aria-label="Fermer le parcours d’intervention"
        onClick={onClose}
      />
      <section
        className="worker-flow"
        id="worker-flow-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worker-flow-title"
        aria-describedby="worker-flow-description"
      >
        <header className="worker-flow__header">
          <div>
            <span className="worker-dashboard__section-kicker">Parcours d’intervention</span>
            <h2 id="worker-flow-title">{stages[step]}</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="worker-flow__close"
            type="button"
            aria-label="Fermer le parcours d’intervention"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <p className="worker-flow__step" id="worker-flow-description">
          Étape {step + 1} sur {stages.length}
        </p>
        <div
          className="worker-flow__progress"
          role="progressbar"
          aria-label="Progression du parcours"
          aria-valuemin={1}
          aria-valuemax={stages.length}
          aria-valuenow={step + 1}
        >
          <span style={{ width: `${((step + 1) / stages.length) * 100}%` }} />
        </div>

        <div className="worker-flow__body" aria-live="polite">
          {step === 0 && (
            <>
              <div className="worker-flow__job">
                <MapPin size={19} aria-hidden="true" />
                <span>
                  <strong>Entretien jardin</strong>
                  <small>Intervention #3592 · Villa Boumoussa</small>
                </span>
                <span className="worker-flow__badge">À démarrer</span>
              </div>
              <div className="worker-flow__details">
                <span>
                  Adresse<strong>Rue des Jasmins, La Marsa</strong>
                </span>
                <span>
                  Horaire<strong>Aujourd’hui · 14:00–16:00</strong>
                </span>
                <span>
                  Priorité<strong>Haute</strong>
                </span>
              </div>
              <WorkerTaskList />
              <p className="worker-flow__note">
                Consignes du manager : Attention au chien dans le jardin. Vérifier le portail en
                partant.
              </p>
            </>
          )}
          {step === 1 && (
            <>
              <div className="worker-flow__task-progress">
                <strong>Progression</strong>
                <span>2 / 4</span>
                <div className="worker-flow__progress">
                  <span style={{ width: '50%' }} />
                </div>
                <small>
                  <Clock3 size={14} aria-hidden="true" /> Temps écoulé : 00:48
                </small>
              </div>
              <WorkerTaskList />
              <div className="worker-flow__hint">
                Cochez les tâches réalisées, puis continuez l’intervention.
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h3>
                <Camera size={18} aria-hidden="true" /> Ajouter une preuve
              </h3>
              <p className="worker-flow__muted">
                Ajoutez des photos avant et après l’intervention.
              </p>
              <PhotoUploadGroup label="Photos avant" />
              <PhotoUploadGroup label="Photos après" />
              <FormField className="worker-flow__field" label="Tâche concernée">
                <select defaultValue="Taille des haies">
                  <option>Taille des haies</option>
                  <option>Tonte de la pelouse</option>
                  <option>Désherbage des massifs</option>
                  <option>Arrosage</option>
                </select>
              </FormField>
              <FormField className="worker-flow__field" label="Notes">
                <textarea placeholder="Décrivez le travail effectué..." rows={3} />
              </FormField>
            </>
          )}
          {step === 3 && (
            <>
              <div className="worker-flow__complete">
                <CheckCircle2 size={32} aria-hidden="true" />
                <strong>4 / 4 tâches terminées</strong>
                <small>Durée totale : 1 h 52</small>
              </div>
              <div className="worker-flow__details">
                <span>
                  Photos<strong>5 photos ajoutées</strong>
                </span>
                <span>
                  Notes<strong>2 notes</strong>
                </span>
                <span>
                  Problèmes<strong>Aucun signalé</strong>
                </span>
              </div>
              <div className="worker-flow__hint">
                Vérifiez les informations avant d’envoyer l’intervention au superviseur.
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <div className="worker-flow__review">
                <span className="worker-flow__badge worker-flow__badge--warning">À corriger</span>
                <strong>Commentaire du superviseur</strong>
                <p>
                  La photo du massif n’est pas nette. Merci de reprendre et d’ajouter une photo de
                  près.
                </p>
              </div>
              <PhotoUploadGroup label="Photos concernées" />
              <div className="worker-flow__hint">
                Remplacez la photo demandée puis renvoyez vos preuves.
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <h3>
                <AlertTriangle size={18} aria-hidden="true" /> Signaler un problème
              </h3>
              <fieldset className="worker-flow__choices">
                <legend>Type de problème</legend>
                {['Équipement', 'Accès', 'Sécurité', 'Client absent', 'Autre'].map((choice) => (
                  <label key={choice}>
                    <input type="radio" name="problem-type" value={choice} />
                    {choice}
                  </label>
                ))}
              </fieldset>
              <fieldset className="worker-flow__choices">
                <legend>Urgence</legend>
                {['Faible', 'Moyenne', 'Urgente'].map((choice) => (
                  <label key={choice}>
                    <input type="radio" name="problem-urgency" value={choice} />
                    {choice}
                  </label>
                ))}
              </fieldset>
              <FormField className="worker-flow__field" label="Description">
                <textarea placeholder="Décrivez le problème..." rows={3} />
              </FormField>
              <PhotoUploadGroup label="Photo" />
            </>
          )}
        </div>

        <footer className="worker-flow__footer">
          <button
            className="worker-flow__secondary"
            type="button"
            disabled={step === 0}
            onClick={() => onStepChange(step - 1)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
            Précédent
          </button>
          <button
            className="worker-flow__primary"
            type="button"
            onClick={() => (isLastStep ? onClose() : onStepChange(step + 1))}
          >
            {isLastStep ? 'Terminer' : step === 3 ? 'Envoyer pour validation' : 'Continuer'}
            {!isLastStep && <ChevronRight size={17} aria-hidden="true" />}
          </button>
        </footer>
      </section>
    </div>
  );
}

function WorkerTaskList() {
  return (
    <ul className="worker-flow__tasks">
      <li>
        <CheckCircle2 size={17} aria-hidden="true" /> Tonte de la pelouse
      </li>
      <li>
        <CheckCircle2 size={17} aria-hidden="true" /> Taille des haies
      </li>
      <li>
        <span aria-hidden="true" /> Désherbage des massifs
      </li>
      <li>
        <span aria-hidden="true" /> Arrosage
      </li>
    </ul>
  );
}

function PhotoUploadGroup({ label }: { label: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="worker-flow__photo-group">
      <strong>{label}</strong>
      <div>
        <button
          type="button"
          aria-label={`${label} : prendre une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <Camera size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`${label} : choisir une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`${label} : ajouter une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <Plus size={19} aria-hidden="true" />
        </button>
      </div>
      <input
        ref={inputRef}
        className="worker-flow__file-input"
        type="file"
        accept="image/*"
        capture="environment"
      />
    </div>
  );
}
