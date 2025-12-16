export type LanguageCode = 'en' | 'fr';

export interface Language {
  code: LanguageCode;
  label: string;
  flag: string;
}

export const availableLanguages: Language[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' }
];

export { default as en } from './en.json';
export { default as fr } from './fr.json';