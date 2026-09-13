// src/i18n/index.ts
// Two locales today: French (default) and Arabic.
// Arabic is a placeholder — RTL wiring is deliberately deferred until
// the app ships in French first (see AGI-28 PR notes).
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import ar from './locales/ar.json';

const STORAGE_KEY = 'agi-language';
const DEFAULT_LANGUAGE = 'fr';

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    ar: { translation: ar },
  },
  lng: localStorage.getItem(STORAGE_KEY) ?? DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  localStorage.setItem(STORAGE_KEY, lng);
  document.documentElement.lang = lng;
  // document.documentElement.dir is intentionally not set — see AGI-28.
});

export default i18n;
