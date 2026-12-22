import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import './app/i18n';
import App from './app/App';
import { setAuthGetter, setSessionRecoveryHandler } from '@/lib/http';
import { initTheme } from '@/lib/theme';
import { useAuthStore } from '@/app/store';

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

initTheme();

const persistedSession = useAuthStore.getState();
void persistedSession.checkAuth();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
