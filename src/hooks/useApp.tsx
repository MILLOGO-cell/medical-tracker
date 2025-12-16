import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { Spacing, FontSizes, BorderRadius } from '../constants/theme';

type FontSizeMultiplier = 'small' | 'normal' | 'large';

export const useApp = () => {
  const theme = useTheme();
  const language = useLanguage();
  const preferences = usePreferences();

  const getFontSize = (base: number): number => {
    const multipliers: Record<FontSizeMultiplier, number> = {
      small: 0.85,
      normal: 1,
      large: 1.15
    };
    return base * (multipliers[preferences.fontSize] || 1);
  };

  return {
    // Theme
    colors: theme.colors,
    isDark: theme.isDark,
    themeMode: theme.themeMode,
    changeTheme: theme.changeTheme,
    
    // Language
    t: language.t,
    language: language.language,
    changeLanguage: language.changeLanguage,
    
    // Preferences
    fontSize: preferences.fontSize,
    animations: preferences.animations,
    notifications: preferences.notifications,
    changeFontSize: preferences.changeFontSize,
    toggleAnimations: preferences.toggleAnimations,
    toggleNotifications: preferences.toggleNotifications,
    getFontSize,
    
    // Constants
    spacing: Spacing,
    baseFontSize: FontSizes,
    borderRadius: BorderRadius,
    
    // Loading states
    isLoading: theme.isLoading || language.isLoading || preferences.isLoading
  };
};