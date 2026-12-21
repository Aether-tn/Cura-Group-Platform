import { Link, useNavigate } from 'react-router-dom';
import CuraBrand from '@/components/common/CuraBrand';

type ErrorPageAction = {
  label: string;
  to?: string;
  onClick?: () => void;
  variant?: 'outline' | 'solid';
};

export default function ErrorPage({
  code,
  title,
  description,
  actions,
}: {
  code: string;
  title: string;
  description: string;
  actions: ErrorPageAction[];
}) {
  const navigate = useNavigate();

  return (
    <main className="relative isolate flex min-h-svh overflow-hidden bg-[#14221a] text-[#f3f1e8]">
      <div
        className="absolute inset-0 -z-10 bg-[url('/jardinage-login.png')] bg-cover bg-[center_70%]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,24,16,0.42),rgba(8,22,15,0.78))]"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-svh w-full max-w-[1512px] flex-col px-[clamp(22px,6vw,72px)] py-7">
        <CuraBrand />

        <section className="flex flex-1 flex-col items-center justify-center px-2 py-10 text-center">
          <p className="font-['Cormorant_Garamond',Georgia,serif] text-[clamp(84px,18vw,168px)] leading-none font-normal tracking-[-0.04em] text-white">
            {code}
          </p>
          <h1 className="mt-3 text-[clamp(22px,4vw,34px)] font-semibold tracking-[-0.03em] text-white">
            {title}
          </h1>
          <p className="mt-3 max-w-[28rem] text-[13px] leading-6 font-light text-[rgba(243,241,232,0.78)]">
            {description}
          </p>

          <div className="mt-8 flex w-full max-w-[28rem] flex-col gap-3 min-[761px]:flex-row min-[761px]:justify-center">
            {actions.map((action) => {
              const className =
                action.variant === 'outline'
                  ? 'inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-[rgba(243,241,232,0.55)] bg-transparent px-6 text-[13px] font-semibold text-white no-underline'
                  : 'inline-flex min-h-12 flex-1 items-center justify-center rounded-full border-0 bg-[#1c7c49] px-6 text-[13px] font-semibold text-white no-underline';

              if (action.to) {
                return (
                  <Link key={action.label} className={className} to={action.to}>
                    {action.label}
                  </Link>
                );
              }

              return (
                <button
                  key={action.label}
                  className={className}
                  type="button"
                  onClick={action.onClick ?? (() => navigate(-1))}
                >
                  {action.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
