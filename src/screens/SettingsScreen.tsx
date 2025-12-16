import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Card, AppText } from '../components';
import { availableLanguages } from '../locales';

const SettingsScreen = () => {
  const { 
    colors, 
    spacing, 
    baseFontSize, 
    borderRadius, 
    t, 
    language, 
    changeLanguage, 
    themeMode, 
    changeTheme,
    fontSize,
    changeFontSize,
    animations,
    toggleAnimations,
    notifications,
    toggleNotifications
  } = useApp();

  const themeOptions = [
    { value: 'light' as const, label: t('settings.lightMode'), icon: '☀️' },
    { value: 'dark' as const, label: t('settings.darkMode'), icon: '🌙' },
    { value: 'system' as const, label: t('settings.systemMode'), icon: '⚙️' }
  ];

  const fontSizeOptions = [
    { value: 'small' as const, label: t('settings.fontSmall'), icon: 'A' },
    { value: 'normal' as const, label: t('settings.fontNormal'), icon: 'A' },
    { value: 'large' as const, label: t('settings.fontLarge'), icon: 'A' }
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={{ padding: spacing.md }} 
        showsVerticalScrollIndicator={false}
      >
        {/* Language Section */}
        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={styles.sectionTitle}>
            {t('settings.language')}
          </AppText>
          <View style={styles.optionsContainer}>
            {availableLanguages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.option,
                  {
                    backgroundColor: language === lang.code ? colors.primary : 'transparent',
                    borderColor: colors.border,
                    borderRadius: borderRadius.md,
                    padding: spacing.sm
                  }
                ]}
                onPress={() => changeLanguage(lang.code)}
              >
                <AppText size={baseFontSize.xl}>{lang.flag}</AppText>
                <AppText 
                  variant="caption"
                  color={language === lang.code ? '#FFFFFF' : colors.text}
                >
                  {lang.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Theme Section */}
        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={styles.sectionTitle}>
            {t('settings.theme')}
          </AppText>
          <View style={styles.optionsContainer}>
            {themeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  {
                    backgroundColor: themeMode === option.value ? colors.primary : 'transparent',
                    borderColor: colors.border,
                    borderRadius: borderRadius.md,
                    padding: spacing.sm
                  }
                ]}
                onPress={() => changeTheme(option.value)}
              >
                <AppText size={baseFontSize.xl}>{option.icon}</AppText>
                <AppText 
                  variant="caption"
                  color={themeMode === option.value ? '#FFFFFF' : colors.text}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Font Size Section */}
        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={styles.sectionTitle}>
            {t('settings.fontSize')}
          </AppText>
          <View style={styles.optionsContainer}>
            {fontSizeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  {
                    backgroundColor: fontSize === option.value ? colors.primary : 'transparent',
                    borderColor: colors.border,
                    borderRadius: borderRadius.md,
                    padding: spacing.sm
                  }
                ]}
                onPress={() => changeFontSize(option.value)}
              >
                <AppText 
                  size={option.value === 'small' ? 14 : option.value === 'large' ? 22 : 18}
                >
                  {option.icon}
                </AppText>
                <AppText 
                  variant="caption"
                  color={fontSize === option.value ? '#FFFFFF' : colors.text}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Preferences Section */}
        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={styles.sectionTitle}>
            {t('settings.preferences')}
          </AppText>
          
          <View style={[styles.switchRow, { marginBottom: spacing.sm }]}>
            <View style={styles.switchInfo}>
              <AppText style={styles.switchLabel}>
                {t('settings.animations')}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {t('settings.animationsDesc')}
              </AppText>
            </View>
            <Switch
              value={animations}
              onValueChange={toggleAnimations}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <AppText style={styles.switchLabel}>
                {t('settings.notifications')}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {t('settings.notificationsDesc')}
              </AppText>
            </View>
            <Switch
              value={notifications}
              onValueChange={toggleNotifications}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {/* About Section */}
        <Card>
          <AppText variant="h2" style={[styles.sectionTitle, { marginBottom: spacing.sm }]}>
            {t('common.appName')}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            Version 1.0.0
          </AppText>
          <AppText 
            variant="caption" 
            color={colors.textSecondary} 
            style={{ marginTop: spacing.xs }}
          >
            © 2024 Expo App Starter
          </AppText>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
  sectionTitle: { 
    marginBottom: 12 
  },
  optionsContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 8 
  },
  option: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    gap: 8 
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  switchInfo: {
    flex: 1,
    marginRight: 12
  },
  switchLabel: {
    marginBottom: 4
  }
});

export default SettingsScreen;