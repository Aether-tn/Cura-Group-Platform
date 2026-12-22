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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

const stages = ['Démarrer', 'Progression', 'Preuves', 'Terminer', 'Validation', 'Problème'];

const mutedClass = 'm-0 text-[11px] leading-[1.55] text-[var(--worker-muted)]';
const fieldClass = 'grid gap-1.5 text-[11px] font-[650] text-[var(--worker-ink)]';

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
    <div className="fixed inset-0 z-40 grid place-items-center p-[18px] max-[540px]:p-2.5">
      <Button
        variant="plain"
        className="absolute inset-0 border-0 bg-[rgb(16_26_21_/_62%)] backdrop-blur-[4px]"
        type="button"
        aria-label="Fermer le parcours d’intervention"
        onClick={onClose}
      />
      <Card as="section" className="relative grid max-h-[min(780px,calc(100dvh-36px))] w-[min(100%,560px)] grid-rows-[auto_auto_auto_minmax(0,1fr)_auto] overflow-hidden bg-[#f7f9f7] max-[540px]:max-h-[calc(100dvh-20px)]" id="worker-flow-dialog" role="dialog" aria-modal="true" aria-labelledby="worker-flow-title" aria-describedby="worker-flow-description">
        <header className="flex items-center justify-between gap-3 px-5 pt-[18px] pb-2 max-[540px]:px-[15px] max-[540px]:pt-[15px]">
          <div>
            <span className="mb-1 block text-[9px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-0.5 max-[540px]:text-[8px]">
              Parcours d’intervention
            </span>
            <h2 id="worker-flow-title" className="m-0 text-xl text-[var(--worker-ink)]">
              {stages[step]}
            </h2>
          </div>
          <Button
            ref={closeButtonRef}
            variant="icon"
            type="button"
            aria-label="Fermer le parcours d’intervention"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </header>

        <p
          className="m-0 px-5 pb-[9px] text-xs text-[var(--worker-muted)] max-[540px]:px-[15px]"
          id="worker-flow-description"
        >
          Étape {step + 1} sur {stages.length}
        </p>
        <div
          className="mx-5 h-[5px] overflow-hidden rounded-full bg-[#e5ebe7] max-[540px]:mx-[15px]"
          role="progressbar"
          aria-label="Progression du parcours"
          aria-valuemin={1}
          aria-valuemax={stages.length}
          aria-valuenow={step + 1}
        >
          <span
            className="block h-full rounded-[inherit] bg-[var(--worker-accent)] transition-[width] duration-[180ms]"
            style={{ width: `${((step + 1) / stages.length) * 100}%` }}
          />
        </div>

        <div
          className="grid content-start gap-3 overflow-y-auto px-5 py-4 max-[540px]:gap-2.5 max-[540px]:px-[15px] max-[540px]:py-3"
          aria-live="polite"
        >
          {step === 0 && (
            <>
              <Card className="flex items-center gap-2.5 p-3 text-[var(--worker-accent)]">
                <MapPin size={19} aria-hidden="true" />
                <span className="grid flex-1 gap-1 text-[var(--worker-ink)]">
                  <strong className="text-xs">Entretien jardin</strong>
                  <small className="text-[11px] text-[var(--worker-muted)]">
                    Intervention #3592 · Villa Boumoussa
                  </small>
                </span>
                <span className="rounded-full bg-[var(--worker-tint)] px-2 py-[5px] text-[10px] font-bold whitespace-nowrap text-[var(--worker-accent-dark)]">
                  À démarrer
                </span>
              </Card>
              <Card className="grid gap-2 p-3">
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Adresse
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">
                    Rue des Jasmins, La Marsa
                  </strong>
                </span>
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Horaire
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">
                    Aujourd’hui · 14:00–16:00
                  </strong>
                </span>
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Priorité
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">Haute</strong>
                </span>
              </Card>
              <WorkerTaskList />
              <p className={mutedClass}>
                Consignes du manager : Attention au chien dans le jardin. Vérifier le portail en
                partant.
              </p>
            </>
          )}
          {step === 1 && (
            <>
              <Card className="grid grid-cols-[1fr_auto] gap-2 p-3 text-xs text-[var(--worker-ink)]">
                <strong>Progression</strong>
                <span>2 / 4</span>
                <div className="col-span-full h-[5px] overflow-hidden rounded-full bg-[#e5ebe7]">
                  <span
                    className="block h-full rounded-[inherit] bg-[var(--worker-accent)] transition-[width] duration-[180ms]"
                    style={{ width: '50%' }}
                  />
                </div>
                <small className="col-span-full flex items-center gap-[5px] text-[var(--worker-muted)]">
                  <Clock3 size={14} aria-hidden="true" /> Temps écoulé : 00:48
                </small>
              </Card>
              <WorkerTaskList />
              <div className={`${mutedClass} rounded-[11px] bg-[var(--worker-tint)] p-[11px]`}>
                Cochez les tâches réalisées, puis continuez l’intervention.
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h3 className="m-0 flex items-center gap-2 text-sm text-[var(--worker-ink)]">
                <Camera size={18} aria-hidden="true" /> Ajouter une preuve
              </h3>
              <p className={mutedClass}>Ajoutez des photos avant et après l’intervention.</p>
              <PhotoUploadGroup label="Photos avant" />
              <PhotoUploadGroup label="Photos après" />
              <FormField className={fieldClass} label="Tâche concernée">
                <Select defaultValue="Taille des haies">
                  <option>Taille des haies</option>
                  <option>Tonte de la pelouse</option>
                  <option>Désherbage des massifs</option>
                  <option>Arrosage</option>
                </Select>
              </FormField>
              <FormField className={fieldClass} label="Notes">
                <Textarea placeholder="Décrivez le travail effectué..." rows={3} />
              </FormField>
            </>
          )}
          {step === 3 && (
            <>
              <Card className="grid justify-items-center gap-[7px] p-3 text-[var(--worker-accent)]">
                <CheckCircle2 size={32} aria-hidden="true" />
                <strong className="text-sm text-[var(--worker-ink)]">4 / 4 tâches terminées</strong>
                <small className="text-[10px] text-[var(--worker-muted)]">
                  Durée totale : 1 h 52
                </small>
              </Card>
              <Card className="grid gap-2 p-3">
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Photos
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">
                    5 photos ajoutées
                  </strong>
                </span>
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Notes
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">
                    2 notes
                  </strong>
                </span>
                <span className="flex justify-between gap-3 text-[11px] text-[var(--worker-muted)]">
                  Problèmes
                  <strong className="text-right font-[650] text-[var(--worker-ink)]">
                    Aucun signalé
                  </strong>
                </span>
              </Card>
              <div className={`${mutedClass} rounded-[11px] bg-[var(--worker-tint)] p-[11px]`}>
                Vérifiez les informations avant d’envoyer l’intervention au superviseur.
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <Card className="grid justify-items-start gap-2 p-3">
                <span className="rounded-full bg-[#fff0ed] px-2 py-[5px] text-[10px] font-bold whitespace-nowrap text-[#c83d32]">
                  À corriger
                </span>
                <strong className="text-[var(--worker-ink)]">Commentaire du superviseur</strong>
                <p className="m-0">
                  La photo du massif n’est pas nette. Merci de reprendre et d’ajouter une photo de
                  près.
                </p>
              </Card>
              <PhotoUploadGroup label="Photos concernées" />
              <div className={`${mutedClass} rounded-[11px] bg-[var(--worker-tint)] p-[11px]`}>
                Remplacez la photo demandée puis renvoyez vos preuves.
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <h3 className="m-0 flex items-center gap-2 text-sm text-[var(--worker-ink)]">
                <AlertTriangle size={18} aria-hidden="true" /> Signaler un problème
              </h3>
              <fieldset className="m-0 flex flex-wrap gap-[7px] border-0 p-0">
                <legend className="mb-[7px] w-full text-[11px] font-bold text-[var(--worker-ink)]">
                  Type de problème
                </legend>
                {['Équipement', 'Accès', 'Sécurité', 'Client absent', 'Autre'].map((choice) => (
                  <label
                    key={choice}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--worker-line)] bg-[var(--worker-surface)] px-[9px] py-1.5 text-[10px] text-[var(--worker-muted)]"
                  >
                    <Input
                      type="radio"
                      name="problem-type"
                      value={choice}
                      className="accent-[var(--worker-accent)]"
                    />
                    {choice}
                  </label>
                ))}
              </fieldset>
              <fieldset className="m-0 flex flex-wrap gap-[7px] border-0 p-0">
                <legend className="mb-[7px] w-full text-[11px] font-bold text-[var(--worker-ink)]">
                  Urgence
                </legend>
                {['Faible', 'Moyenne', 'Urgente'].map((choice) => (
                  <label
                    key={choice}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--worker-line)] bg-[var(--worker-surface)] px-[9px] py-1.5 text-[10px] text-[var(--worker-muted)]"
                  >
                    <Input
                      type="radio"
                      name="problem-urgency"
                      value={choice}
                      className="accent-[var(--worker-accent)]"
                    />
                    {choice}
                  </label>
                ))}
              </fieldset>
              <FormField className={fieldClass} label="Description">
                <Textarea placeholder="Décrivez le problème..." rows={3} />
              </FormField>
              <PhotoUploadGroup label="Photo" />
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-[var(--worker-line)] bg-[var(--worker-surface)] px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] max-[540px]:px-[15px]">
          <Button
            variant="secondary"
            type="button"
            disabled={step === 0}
            onClick={() => onStepChange(step - 1)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
            Précédent
          </Button>
          <Button
            variant="primary"
            type="button"
            onClick={() => (isLastStep ? onClose() : onStepChange(step + 1))}
          >
            {isLastStep ? 'Terminer' : step === 3 ? 'Envoyer pour validation' : 'Continuer'}
            {!isLastStep && <ChevronRight size={17} aria-hidden="true" />}
          </Button>
        </footer>
      </Card>
    </div>
  );
}

function WorkerTaskList() {
  return (
    <Card as="ul" className="m-0 grid list-none gap-0 p-3">
      <li className="flex min-h-[34px] items-center gap-2 text-[11px] text-[var(--worker-ink)]">
        <CheckCircle2 size={17} aria-hidden="true" className="text-[var(--worker-accent)]" /> Tonte
        de la pelouse
      </li>
      <li className="flex min-h-[34px] items-center gap-2 text-[11px] text-[var(--worker-ink)]">
        <CheckCircle2 size={17} aria-hidden="true" className="text-[var(--worker-accent)]" /> Taille
        des haies
      </li>
      <li className="flex min-h-[34px] items-center gap-2 text-[11px] text-[var(--worker-ink)]">
        <span
          aria-hidden="true"
          className="h-[17px] w-[17px] rounded-full border border-[#d5ded8]"
        />{' '}
        Désherbage des massifs
      </li>
      <li className="flex min-h-[34px] items-center gap-2 text-[11px] text-[var(--worker-ink)]">
        <span
          aria-hidden="true"
          className="h-[17px] w-[17px] rounded-full border border-[#d5ded8]"
        />{' '}
        Arrosage
      </li>
    </Card>
  );
}

function PhotoUploadGroup({ label }: { label: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Card className="grid gap-[9px] p-3 text-[var(--worker-ink)]">
      <strong className="text-xs">{label}</strong>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary" className="h-[54px] w-[54px] border-dashed p-0"
          aria-label={`${label} : prendre une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <Camera size={19} aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary" className="h-[54px] w-[54px] border-dashed p-0"
          aria-label={`${label} : choisir une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={19} aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary" className="h-[54px] w-[54px] border-dashed p-0"
          aria-label={`${label} : ajouter une photo`}
          onClick={() => inputRef.current?.click()}
        >
          <Plus size={19} aria-hidden="true" />
        </Button>
      </div>
      <Input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="environment"
      />
    </Card>
  );
}
