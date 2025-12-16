import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useApp } from '../hooks/useApp';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}

const Card = ({ children, style }: CardProps) => {
  const { colors, spacing, borderRadius } = useApp();
  
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          padding: spacing.md,
          borderRadius: borderRadius.lg,
          shadowColor: colors.shadow,
          borderColor: colors.border
        },
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1
  }
});

export default Card;