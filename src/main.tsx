import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';
import { setAuthGetter } from '@/lib/http';
import { useAuthStore } from '@/store/authStore';
import { env } from '@/lib/env';
import type { User } from '@/types/auth';

// Register the auth getter once, before any API call can happen.
// This is what breaks the http.ts ⇄ authStore cycle.
setAuthGetter(() => {
  const { token, tenantId } = useAuthStore.getState();
  return { token, tenantId };
});

// Temporary dev auth bypass — see AGI-28 and AGI-29 (real auth).
// Fakes a logged-in administrator so guards and Layout render.
if (env.IS_DEV) {
  const devUser: User = {
    id: '00000000-0000-0000-0000-000000000001',
    tenantId: env.DEFAULT_TENANT_ID,
    email: 'dev@agi.local',
    isActive: true,
    twoFactorEnabled: false,
    workerType: {
      id: '00000000-0000-0000-0000-000000000002',
      code: 'ADMINISTRATOR',
      label: 'Administrator',
      isActive: true,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  useAuthStore.setState({
    user: devUser,
    token: 'dev-token',
    isAuthenticated: true,
    isLoading: false,
    tenantId: env.DEFAULT_TENANT_ID,
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);