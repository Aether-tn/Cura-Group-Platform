import { CalendarIcon } from '@/components/ui/icons';

export default function ManagerDashboardWelcome({ managerName }: { managerName: string }) {
  return (
    <div className="flex items-center justify-between gap-5">
      <div>
        <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
          Vue d’ensemble
        </span>
        <h1 className="m-0 text-[clamp(24px,3vw,32px)] tracking-[-0.04em]">
          Bonjour, {managerName}
        </h1>
        <p className="mt-[7px] mb-0 text-sm text-[#737373] dark:text-[#a3a3a3]">
          Organisez les interventions et suivez leur avancement.
        </p>
      </div>
      <span className="flex items-center gap-2 text-xs text-[#737373] capitalize dark:text-[#a3a3a3] max-[760px]:hidden">
        <CalendarIcon size={15} aria-hidden="true" />
        {new Intl.DateTimeFormat('fr-FR', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
        }).format(new Date())}
      </span>
    </div>
  );
}
