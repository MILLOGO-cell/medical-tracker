import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle
} from 'react-native';
import { useApp } from '../hooks/useApp';

interface CheckboxProps {
  checked: boolean;
  onPress: () => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  style?: ViewStyle | ViewStyle[];
  labelPosition?: 'left' | 'right';
}

const Checkbox = ({
  checked,
  onPress,
  label,
  disabled = false,
  size = 'md',
  color,
  style,
  labelPosition = 'right'
}: CheckboxProps) => {
  const { colors, spacing, baseFontSize, borderRadius, getFontSize } = useApp();

  const getSizeStyle = () => {
    const sizes = {
      sm: { width: 18, height: 18, iconSize: 12 },
      md: { width: 24, height: 24, iconSize: 16 },
      lg: { width: 32, height: 32, iconSize: 22 }
    };
    return sizes[size];
  };

  const sizeStyle = getSizeStyle();
  const activeColor = color || colors.primary;

  const CheckboxBox = (
    <View
      style={[
        styles.checkbox,
        {
          width: sizeStyle.width,
          height: sizeStyle.height,
          borderRadius: borderRadius.sm,
          borderColor: checked ? activeColor : colors.border,
          backgroundColor: checked ? activeColor : 'transparent'
        },
        disabled && styles.disabled
      ]}
    >
      {checked && (
        <Text style={[styles.checkIcon, { fontSize: sizeStyle.iconSize }]}>
          ✓
        </Text>
      )}
    </View>
  );

  const LabelText = label ? (
    <Text
      style={[
        styles.label,
        {
          color: colors.text,
          fontSize: getFontSize(baseFontSize.md),
          marginLeft: labelPosition === 'right' ? spacing.sm : 0,
          marginRight: labelPosition === 'left' ? spacing.sm : 0
        }
      ]}
    >
      {label}
    </Text>
  ) : null;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
    >
      {labelPosition === 'left' && LabelText}
      {CheckboxBox}
      {labelPosition === 'right' && LabelText}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8
  },
  checkbox: {
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkIcon: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  label: {
    flex: 1
  },
  disabled: {
    opacity: 0.5
  }
});

export default Checkbox;