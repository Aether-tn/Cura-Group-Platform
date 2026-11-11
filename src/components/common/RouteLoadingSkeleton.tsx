import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';

interface RouteLoadingSkeletonProps {
  variant: 'application' | 'authentication';
}

function ApplicationSkeleton() {
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside
        aria-hidden="true"
        className="hidden w-72 shrink-0 border-r border-border bg-card p-5 md:block"
      >
        <Skeleton className="mb-10 h-10 w-36" />
        <div className="space-y-3">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center justify-between border-b border-border px-4 sm:px-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </header>
        <main className="space-y-6 p-4 sm:p-6 lg:p-8">
          <Skeleton className="h-8 w-56" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <section
                aria-hidden="true"
                className="space-y-4 rounded-card border border-border bg-card p-5 shadow-card"
                key={index}
              >
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-8 w-3/5" />
                <Skeleton className="h-3 w-4/5" />
              </section>
            ))}
          </div>
          <section
            aria-hidden="true"
            className="space-y-4 rounded-card border border-border bg-card p-5 shadow-card"
          >
            <Skeleton className="h-6 w-48" />
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton className="h-10 w-full" key={index} />
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}

function AuthenticationSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <div aria-hidden="true" className="min-h-64 bg-primary/10 md:min-h-screen md:w-1/2" />
      <div
        aria-hidden="true"
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 p-8"
      >
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

export default function RouteLoadingSkeleton({ variant }: RouteLoadingSkeletonProps) {
  const { t } = useTranslation();

  return (
    <div role="status" aria-label={t('common.loading')} aria-busy="true">
      {variant === 'application' ? <ApplicationSkeleton /> : <AuthenticationSkeleton />}
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}
