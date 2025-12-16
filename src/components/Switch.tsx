import React from 'react';
import {
  Switch as RNSwitch,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  Platform
} from 'react-native';
import { useApp } from '../hooks/useApp';

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  helperText?: string;
  disabled?: boolean;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle | ViewStyle[];
  labelPosition?: 'left' | 'right' | 'top';
}

const Switch = ({
  value,
  onValueChange,
  label,
  helperText,
  disabled = false,
  color,
  size = 'md',
  style,
  labelPosition = 'left'
}: SwitchProps) => {
  const { colors, spacing, baseFontSize, getFontSize } = useApp();

  const activeColor = color || colors.primary;

  const getSwitchScale = () => {
    const scales = {
      sm: 0.8,
      md: 1,
      lg: 1.2
    };
    return scales[size];
  };

  const SwitchComponent = (
    <View style={{ transform: [{ scale: getSwitchScale() }] }}>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: colors.border,
          true: activeColor
        }}
        thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
        ios_backgroundColor={colors.border}
      />
    </View>
  );

  const LabelContent = label ? (
    <View style={styles.labelContainer}>
      <Text
        style={[
          styles.label,
          {
            color: colors.text,
            fontSize: getFontSize(baseFontSize.md)
          }
        ]}
      >
        {label}
      </Text>
      {helperText && (
        <Text
          style={[
            styles.helperText,
            {
              color: colors.textSecondary,
              fontSize: getFontSize(baseFontSize.sm)
            }
          ]}
        >
          {helperText}
        </Text>
      )}
    </View>
  ) : null;

  const isHorizontal = labelPosition === 'left' || labelPosition === 'right';

  return (
    <View
      style={[
        styles.container,
        isHorizontal ? styles.horizontal : styles.vertical,
        disabled && styles.disabled,
        style
      ]}
    >
      {labelPosition === 'left' && LabelContent}
      {labelPosition === 'top' && LabelContent}
      {SwitchComponent}
      {labelPosition === 'right' && LabelContent}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8
  },
  horizontal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  vertical: {
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  labelContainer: {
    flex: 1
  },
  label: {
    fontWeight: '500',
    marginBottom: 2
  },
  helperText: {
    marginTop: 2
  },
  disabled: {
    opacity: 0.5
  }
});

export default Switch;