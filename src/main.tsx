import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';
import { setAuthGetter, setSessionRecoveryHandler } from '@/lib/http';
import { useAuthStore } from '@/store/authStore';
import { env } from '@/lib/env';
import type { User } from '@/types/auth';

// Register the auth getter once, before any API call can happen.
// This is what breaks the http.ts ⇄ authStore cycle.
setAuthGetter(() => {
  const { token, tenantCode } = useAuthStore.getState();
  return { token, tenantCode };
});

setSessionRecoveryHandler(async () => {
  await useAuthStore.getState().refreshSession();
  return useAuthStore.getState().token;
});

const persistedSession = useAuthStore.getState();

if (env.IS_DEV && persistedSession.token && persistedSession.token !== 'dev-token') {
  void persistedSession.checkAuth();
} else if (env.IS_DEV) {
  const devUser: User = {
    id: '00000000-0000-0000-0000-000000000001',
    tenantId: env.DEFAULT_TENANT_ID,
    email: 'dev@cura.local',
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
    refreshToken: null,
    tenantId: env.DEFAULT_TENANT_ID,
    tenantCode: env.DEFAULT_TENANT_ID,
    isAuthenticated: true,
    isLoading: false,
  });
} else {
  void persistedSession.checkAuth();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
