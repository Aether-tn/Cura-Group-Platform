import { useTranslation } from 'react-i18next';
import { publicAsset } from '@/lib/publicAsset';

export default function LoginVisual() {
  const { t } = useTranslation();

  return (
    <section
      className="relative flex min-h-[clamp(220px,34svh,340px)] flex-none flex-col bg-[#0e3c31] bg-cover bg-center px-[clamp(24px,6vw,88px)] py-[clamp(22px,4vh,38px)] text-white max-[760px]:min-h-[clamp(250px,40svh,340px)] max-[760px]:px-[18px] max-[760px]:py-3 max-[760px]:bg-[center_32%] min-[900px]:isolate min-[900px]:min-h-svh min-[900px]:flex-[0_0_56%] min-[900px]:p-[clamp(32px,5vw,72px)] max-[760px]:max-h-[720px]:min-h-[205px] max-[760px]:max-h-[720px]:pt-2.5 max-[760px]:max-h-[620px]:min-h-[178px]"
      style={{ backgroundImage: `url("${publicAsset('jardinage-login.png')}")` }}
    >
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,46,31,0.64),rgba(10,46,31,0.1)_55%,rgba(10,46,31,0.48))] min-[900px]:z-0 min-[900px]:bg-[linear-gradient(180deg,rgba(10,46,31,0.52),rgba(10,46,31,0.08)_42%,rgba(10,46,31,0.62))]"
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute right-0 bottom-[-1px] left-0 z-10 h-[clamp(44px,8vh,64px)] w-full fill-white max-[760px]:h-[8vh] max-[760px]:max-h-[62px] max-[760px]:min-h-12 min-[900px]:hidden"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 62C190 18 370 10 650 31C930 52 1160 76 1440 62V100H0V62Z" />
      </svg>
      <svg
        className="pointer-events-none absolute top-0 right-[-1px] z-10 hidden h-full w-[clamp(120px,22%,180px)] fill-white min-[900px]:block"
        viewBox="0 0 100 800"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M70 0C58 95 48 195 47 310C45 430 51 535 57 625C61 700 64 760 64 800H100V0Z" />
      </svg>
      <div className="relative z-10 flex min-h-full flex-1 flex-col">
        <p className="mt-[22px] ml-0.5 hidden text-[10px] font-bold tracking-[0.14em] text-white min-[900px]:block">
          {t('identity.login.desktopTagline')}
        </p>
        <p className="mt-5 ml-0.5 text-[11px] font-semibold tracking-[0.17em] max-[760px]:mt-3 max-[760px]:text-[9px] min-[900px]:hidden max-[760px]:max-h-[720px]:mt-2 max-[760px]:max-h-[720px]:text-[8px]">
          {t('identity.login.tagline')}
        </p>
        <p className="mt-auto mb-2.5 ml-0.5 hidden max-w-[440px] text-[clamp(25px,2.8vw,38px)] leading-[1.15] font-semibold tracking-[-0.035em] text-balance text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.42)] min-[900px]:block">
          {t('identity.login.gardenVisualCaption')}
        </p>
      </div>
    </section>
  );
}
