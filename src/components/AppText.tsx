import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useApp } from '../hooks/useApp';

interface AppTextProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'body' | 'caption';
  style?: TextStyle | TextStyle[];
  color?: string;
  size?: number;
  numberOfLines?: number; // ← Ajouté
}

const AppText = ({ 
  children, 
  variant = 'body', 
  style, 
  color,
  size,
  numberOfLines // ← Ajouté
}: AppTextProps) => {
  const { colors, baseFontSize, getFontSize } = useApp();
  
  const getVariantSize = () => {
    switch (variant) {
      case 'h1': return baseFontSize.xl;
      case 'h2': return baseFontSize.lg;
      case 'caption': return baseFontSize.sm;
      default: return baseFontSize.md;
    }
  };
  
  const finalSize = size ? getFontSize(size) : getFontSize(getVariantSize());
  const finalColor = color || colors.text;
  
  return (
    <Text 
      style={[{ fontSize: finalSize, color: finalColor }, style]}
      numberOfLines={numberOfLines} // ← Ajouté
    >
      {children}
    </Text>
  );
};

export default AppText;