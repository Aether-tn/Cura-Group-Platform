import { publicAsset } from '@/lib/publicAsset';

export default function CuraBrand({
  markClassName = 'h-[46px] w-[46px] max-[640px]:h-[42px] max-[640px]:w-[42px]',
  wordmarkClassName = 'grid gap-px leading-none',
  titleClassName = 'text-[13px] font-semibold tracking-[0.2em]',
  subtitleClassName = 'text-[8px] tracking-[0.31em] text-[rgba(244,243,238,0.7)]',
}: {
  markClassName?: string;
  wordmarkClassName?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[#f4f3ee]" aria-label="CURA Groupe">
      <span className={`block shrink-0 ${markClassName}`} aria-hidden="true">
        <img className="block h-full w-full object-contain" src={publicAsset('cura-mark.png')} alt="" />
      </span>
      <span className={wordmarkClassName}>
        <strong className={titleClassName}>CURA</strong>
        <span className={subtitleClassName}>GROUPE</span>
      </span>
    </div>
  );
}
