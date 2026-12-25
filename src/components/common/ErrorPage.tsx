import { Link, useNavigate } from 'react-router-dom';
import CuraBrand from '@/components/common/CuraBrand';
import { Button, buttonVariants } from '@/components/ui/button';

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
    <main className="relative isolate flex min-h-svh overflow-hidden bg-[#0a2e1f] font-['Plus_Jakarta_Sans',sans-serif] text-[#f4f3ee]">
      <div
        className="absolute inset-0 -z-10 bg-[url('/jardinage-login.png')] bg-cover bg-[center_70%]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,46,31,0.42),rgba(10,46,31,0.78))]"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-svh w-full max-w-[1512px] flex-col px-[clamp(22px,6vw,72px)] py-7">
        <CuraBrand />

        <section className="flex flex-1 flex-col items-center justify-center px-2 py-10 text-center">
          <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(84px,18vw,168px)] leading-none font-semibold tracking-[-0.04em] text-white">
            {code}
          </p>
          <h1 className="mt-3 text-[clamp(22px,4vw,34px)] font-semibold tracking-[-0.03em] text-white">
            {title}
          </h1>
          <p className="mt-3 max-w-[28rem] text-[13px] leading-6 font-light text-[rgba(244,243,238,0.78)]">
            {description}
          </p>

          <div className="mt-8 flex w-full max-w-[28rem] flex-col gap-3 min-[761px]:flex-row min-[761px]:justify-center">
            {actions.map((action) => {
              const variant = action.variant === 'outline' ? 'secondary' : 'primary';
              const className = buttonVariants({
                variant,
                size: 'lg',
                className: 'flex-1 no-underline',
              });

              if (action.to) {
                return (
                  <Link key={action.label} className={className} to={action.to}>
                    {action.label}
                  </Link>
                );
              }

              return (
                <Button
                  key={action.label}
                  variant={variant}
                  size="lg"
                  className="flex-1"
                  type="button"
                  onClick={action.onClick ?? (() => navigate(-1))}
                >
                  {action.label}
                </Button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
