import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { useTheme } from '@/hooks/useTheme';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import OfflineGuard from '@/components/common/OfflineGuard';

export function AppProviders({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
        <ErrorBoundary>
          <OfflineGuard>{children}</OfflineGuard>
        </ErrorBoundary>
        <Toaster richColors position="top-right" theme={resolvedTheme} />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
