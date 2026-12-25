import { UserIcon } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';


export default function ManagerAccountSection({
  managerName,
  email,
}: {
  managerName: string;
  email: string;
}) {
  return (
    <Card as="section" className="p-[22px]" id="manager-account">
      <div className="mb-[17px] flex items-center justify-between gap-5">
        <div>
          <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
            Votre espace
          </span>
          <h2 className="m-0 text-lg tracking-[-0.04em]">Compte</h2>
        </div>
        <UserIcon size={19} aria-hidden="true" />
      </div>
      <div className="flex items-center gap-3">
        <span
          className="grid h-[38px] w-[38px] place-items-center rounded-full bg-[#111111] text-[11px] font-[750] text-white dark:bg-[#f4f4f4] dark:text-[#111111]"
          aria-hidden="true"
        >
          {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
        </span>
        <span className="grid gap-1">
          <strong className="text-[13px]">{managerName}</strong>
          <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">{email}</small>
        </span>
      </div>
    </Card>
  );
}
