import type { ThemeName, ThemeOption } from '../types/recipe';

const THEME_STORAGE_KEY = 'recetas_perfectas_theme';

export const THEMES: ThemeOption[] = [
  {
    id: 'vanilla',
    name: 'Vanilla Clásico',
    primaryColor: '#B5835C',
    secondaryColor: '#6E4424',
    gradient: 'linear-gradient(135deg, #C2936D 0%, #6E4424 100%)',
    bgColor: '#FAF7F2'
  },
  {
    id: 'sage',
    name: 'Sage Orgánico',
    primaryColor: '#6FA481',
    secondaryColor: '#2F593E',
    gradient: 'linear-gradient(135deg, #7BB28D 0%, #2F593E 100%)',
    bgColor: '#F4F7F4'
  },
  {
    id: 'ocean',
    name: 'Ocean Teal',
    primaryColor: '#5396B2',
    secondaryColor: '#1E4C60',
    gradient: 'linear-gradient(135deg, #60A5C2 0%, #1E4C60 100%)',
    bgColor: '#F2F6F8'
  },
  {
    id: 'rose',
    name: 'Rose Vintage',
    primaryColor: '#CE7889',
    secondaryColor: '#7C2E3C',
    gradient: 'linear-gradient(135deg, #DB8798 0%, #7C2E3C 100%)',
    bgColor: '#FAF3F4'
  }
];

export function getInitialTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeName | null;
    if (saved && THEMES.some(t => t.id === saved)) {
      return saved;
    }
  } catch (err) {
    console.warn('Error leyendo tema de localStorage:', err);
  }
  return 'vanilla';
}

export function applyTheme(theme: ThemeName) {
  try {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (err) {
    console.error('Error aplicando tema:', err);
  }
}
