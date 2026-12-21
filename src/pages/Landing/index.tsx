import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import CuraBrand from '@/components/common/CuraBrand';

export default function LandingPage() {
  return (
    <main className="theme-jardin relative isolate flex min-h-svh overflow-hidden bg-[#14221a] font-['Plus_Jakarta_Sans',sans-serif] text-[#f3f1e8] max-[640px]:overflow-auto">
      <div
        className="absolute inset-0 -z-10 bg-[url('/jardinage-login.png')] bg-cover bg-[70%_center] motion-safe:animate-[cura-arrive_1.4s_cubic-bezier(0.2,0.7,0.2,1)_both] max-[640px]:bg-[67%_center]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(12,24,17,0.97)_0%,rgba(12,24,17,0.91)_29%,rgba(12,24,17,0.63)_56%,rgba(12,24,17,0.2)_100%),linear-gradient(0deg,rgba(10,20,14,0.75)_0%,transparent_42%,rgba(10,20,14,0.28)_100%)] max-[640px]:bg-[linear-gradient(90deg,rgba(11,24,17,0.91),rgba(14,30,21,0.48)),linear-gradient(0deg,rgba(10,20,14,0.82),rgba(10,23,16,0.24)_62%,rgba(11,24,17,0.38))]"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-svh w-[min(100%,1512px)] flex-col px-[clamp(24px,6.2vw,96px)] pt-[30px] pb-[25px] max-[800px]:px-[clamp(22px,6vw,48px)] max-[640px]:min-h-svh max-[640px]:px-[22px] max-[640px]:pt-5 max-[640px]:pb-[18px] max-[640px]:max-h-[760px]:min-h-auto">
        <header className="flex items-center justify-between">
          <CuraBrand />
          <p className="m-0 text-[9px] tracking-[0.2em] text-[rgba(243,241,232,0.68)] max-[640px]:hidden">
            LE SOIN DU DÉTAIL, NATURELLEMENT
          </p>
        </header>

        <section
          className="grid flex-1 grid-cols-[minmax(0,1.16fr)_minmax(330px,0.84fr)] items-center gap-[clamp(55px,10vw,150px)] py-[45px] pb-[51px] max-[800px]:grid-cols-[minmax(0,1fr)_minmax(290px,0.86fr)] max-[800px]:gap-[35px] max-[640px]:grid-cols-1 max-[640px]:content-center max-[640px]:gap-[38px] max-[640px]:py-14 max-[640px]:pb-[42px] max-[640px]:max-h-[760px]:content-start max-[640px]:max-h-[760px]:gap-[27px] max-[640px]:max-h-[760px]:py-[39px] max-[640px]:max-h-[760px]:pb-8 min-[1500px]:gap-[150px]"
          aria-labelledby="cura-title"
        >
          <div className="max-w-[590px]">
            <p className="m-0 flex items-center gap-2.5 text-[10px] font-medium tracking-[0.16em] text-[rgba(243,241,232,0.7)] uppercase">
              <span
                className="h-[7px] w-[7px] rounded-full bg-[#c4d99b] shadow-[0_0_12px_rgba(196,217,155,0.52)]"
                aria-hidden="true"
              />
              SERVICES DE PROXIMITÉ · DEPUIS 2012
            </p>
            <h1
              id="cura-title"
              className="mt-7 mb-5 font-['Cormorant_Garamond',Georgia,serif] text-[clamp(68px,7.8vw,108px)] leading-[0.86] font-normal tracking-[-0.055em] text-balance text-[#f3f1e8] max-[800px]:text-[clamp(54px,8vw,76px)] max-[640px]:my-[22px] max-[640px]:mb-[18px] max-[640px]:text-[clamp(42px,11vw,62px)] max-[640px]:max-h-[760px]:my-[18px] max-[640px]:max-h-[760px]:mb-3.5 max-[640px]:max-h-[760px]:text-[clamp(40px,10.5vw,58px)]"
            >
              <span className="block">Votre lieu de vie,</span>
              <span className="block text-[#c4d99b] italic">notre attention.</span>
            </h1>
            <p className="mt-7 max-w-[395px] text-[14px] leading-[1.8] font-light text-[rgba(243,241,232,0.75)] max-[640px]:mt-5 max-[640px]:max-w-[355px] max-[640px]:text-[13px] max-[640px]:max-h-[760px]:mt-4 max-[640px]:max-h-[760px]:leading-[1.65]">
              Jardin, piscine et intérieur : nous prenons soin de chaque espace pour vous offrir
              plus de temps, de confort et de sérénité.
            </p>
            <Link
              className="mt-8 inline-flex min-h-[58px] items-center justify-between gap-[30px] rounded-full border border-[rgba(221,230,207,0.7)] bg-[#f3f1e8] py-[7px] pr-2 pl-[22px] text-[13px] font-semibold text-[#17241a] no-underline shadow-[0_12px_32px_rgba(4,12,7,0.28),inset_0_1px_0_rgba(255,255,255,0.7)] transition-[transform,background-color,box-shadow] duration-180 hover:-translate-y-0.5 hover:bg-[#fffef6] hover:shadow-[0_16px_38px_rgba(4,12,7,0.34),inset_0_1px_0_rgba(255,255,255,0.8)] focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-[#c4d99b] max-[640px]:mt-[26px] max-[640px]:min-h-14"
              to="/login"
            >
              <span>Connexion temporaire</span>
              <span
                className="grid h-[42px] w-[42px] place-items-center rounded-full bg-[#1d3524] text-[#f3f1e8]"
                aria-hidden="true"
              >
                <ArrowUpRight size={19} strokeWidth={1.7} />
              </span>
            </Link>
            <p className="mt-[13px] ml-[22px] text-[11px] tracking-[0.04em] text-[rgba(243,241,232,0.61)]">
              Accédez à votre espace personnel
            </p>
          </div>

          <div
            className="relative flex min-h-[min(58vh,540px)] flex-col justify-end overflow-hidden rounded-t-[240px] rounded-b-[12px] border border-[rgba(243,241,232,0.24)] bg-[linear-gradient(180deg,rgba(15,33,22,0.02),rgba(11,23,16,0.78))] p-[clamp(26px,4vw,48px)] shadow-[0_24px_80px_rgba(4,12,7,0.2),inset_0_1px_0_rgba(255,255,255,0.18)] before:absolute before:top-[13%] before:left-1/2 before:aspect-square before:w-[min(58%,260px)] before:-translate-x-1/2 before:rounded-full before:border before:border-[rgba(243,241,232,0.3)] after:absolute after:top-[calc(13%+15px)] after:left-1/2 after:aspect-square after:w-[min(50%,220px)] after:-translate-x-1/2 after:rounded-full after:border after:border-[rgba(196,217,155,0.42)] max-[800px]:min-h-[min(52vh,470px)] max-[640px]:min-h-[350px] max-[640px]:w-[min(100%,430px)] max-[640px]:justify-self-center max-[640px]:p-7"
            aria-hidden="true"
          >
            <span className="relative z-10 text-[9px] tracking-[0.19em] text-[rgba(243,241,232,0.72)]">
              L’ART DE PRENDRE SOIN
            </span>
            <span className="relative z-10 my-3 mb-[26px] font-['Cormorant_Garamond',Georgia,serif] text-[clamp(36px,4vw,56px)] leading-[0.98] text-[#f3f1e8] italic">
              Un quotidien
              <br />
              plus serein.
            </span>
            <span className="relative z-10 text-[9px] tracking-[0.19em] text-[rgba(243,241,232,0.72)]">
              CURA GROUPE · 01 / 01
            </span>
          </div>
        </section>

        <footer className="flex items-center justify-between gap-5 border-t border-[rgba(243,241,232,0.2)] pt-[17px] text-[10px] font-light tracking-[0.04em] text-[rgba(243,241,232,0.65)]">
          <span>JARDIN · PISCINE · INTÉRIEUR</span>
          <span>À vos côtés, près de chez vous</span>
        </footer>
      </div>
    </main>
  );
}
