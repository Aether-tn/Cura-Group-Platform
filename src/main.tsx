import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';
import { setAuthGetter, setSessionRecoveryHandler } from '@/lib/http';
import { useAuthStore } from '@/store/authStore';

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
void persistedSession.checkAuth();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
