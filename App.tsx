import React from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import * as Notifications from 'expo-notifications';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { PreferencesProvider } from './src/contexts/PreferencesContext';
import { SupabaseProvider, useSupabase } from './src/contexts/SupabaseContext';
import { useApp } from './src/hooks/useApp';
import { useNotifications } from './src/hooks/useNotifications';
import TabNavigator from './src/components/TabNavigator';
import HomeScreen from './src/screens/HomeScreen';
import ClientsScreen from './src/screens/ClientsScreen';
import ProductsStackNavigator from './src/navigation/ProductsStackNavigator';
import TreatmentsScreen from './src/screens/TreatmentsScreen';
import MoreStackNavigator from './src/navigation/MoreStackNavigator';
import LoginScreen from './src/screens/LoginScreen';

interface IconProps {
  color: string;
  size: number;
  focused?: boolean;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const AppContent = () => {
  const { colors, isDark, isLoading: appLoading, t } = useApp();
  const { session, isLoading: authLoading } = useSupabase();
  
  useNotifications();

  if (appLoading || authLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  const screens = [
    {
      name: 'Home',
      component: HomeScreen,
      icon: (props: IconProps) => <Ionicons name="home" {...props} />,
      label: t('navigation.home'),
      options: {
        headerShown: false
      }
    },
    {
      name: 'Clients',
      component: ClientsScreen,
      icon: (props: IconProps) => <Ionicons name="people" {...props} />,
      label: t('navigation.clients'),
      options: {
        headerShown: false
      }
    },
    {
      name: 'Products',
      component: ProductsStackNavigator,
      icon: (props: IconProps) => <Ionicons name="cube" {...props} />,
      label: t('navigation.products'),
      options: {
        headerShown: false
      }
    },
    {
      name: 'Treatments',
      component: TreatmentsScreen,
      icon: (props: IconProps) => <Ionicons name="medical" {...props} />,
      label: t('navigation.treatments'),
      options: {
        headerShown: false
      }
    },
    {
      name: 'More',
      component: MoreStackNavigator,
      icon: (props: IconProps) => <Ionicons name="menu" {...props} />,
      label: t('navigation.more'),
      options: {
        headerShown: false
      }
    }
  ];

  const navigationTheme = {
    dark: isDark,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.primary
    }
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <TabNavigator
        screens={screens}
        theme={colors}
        t={t}
      />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SupabaseProvider>
        <ThemeProvider>
          <PreferencesProvider>
            <LanguageProvider>
              <AppContent />
              <Toast />
            </LanguageProvider>
          </PreferencesProvider>
        </ThemeProvider>
      </SupabaseProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});