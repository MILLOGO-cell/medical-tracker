import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

interface Screen {
  name: string;
  component: React.ComponentType<any>;
  icon: (props: { color: string; size: number; focused?: boolean }) => React.ReactNode;
  label: string;
  options?: any; // Ajout des options
}

interface TabNavigatorProps {
  screens: Screen[];
  theme: any;
  t: (key: string) => string;
}

const TabNavigator = ({ screens, theme, t }: TabNavigatorProps) => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600'
        },
        headerShown: false // Désactiver tous les headers par défaut
      }}
    >
      {screens.map((screen) => (
        <Tab.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={{
            tabBarLabel: screen.label,
            tabBarIcon: ({ color, size, focused }) => screen.icon({ color, size, focused }),
            ...screen.options // Spread des options personnalisées
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default TabNavigator;