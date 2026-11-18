import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ptBR from './locales/pt-BR.json';
import enUS from './locales/en-US.json';
import esES from './locales/es-ES.json';

// Recupera idioma salvo ou usa português como padrão
const savedLang = localStorage.getItem('futurovest_lang') || 'pt-BR';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      'pt-BR': { translation: ptBR },
      'en-US': { translation: enUS },
      'es-ES': { translation: esES },
    },
    lng: savedLang,
    fallbackLng: 'pt-BR',
    interpolation: {
      escapeValue: false, // React já escapa por padrão
    },
  });

// Persiste idioma no localStorage sempre que mudar
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('futurovest_lang', lng);
});

// Para adicionar novo idioma:
// 1. Crie src/i18n/locales/xx-XX.json com as mesmas chaves
// 2. Importe aqui e adicione em `resources`
// 3. Adicione a opção no componente LanguageSwitcher

export const AVAILABLE_LANGUAGES = [
  { code: 'pt-BR', label: 'Português', flag: '🇧🇷' },
  { code: 'en-US', label: 'English',   flag: '🇺🇸' },
  { code: 'es-ES', label: 'Español',   flag: '🇪🇸' },
];

export default i18n;
