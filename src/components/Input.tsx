import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../hooks/useApp';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  containerStyle?: ViewStyle | ViewStyle[];
  inputStyle?: TextStyle | TextStyle[];
  variant?: 'outlined' | 'filled' | 'underlined';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  required?: boolean;
  showPasswordToggle?: boolean;
}

const Input = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  disabled = false,
  containerStyle,
  inputStyle,
  variant = 'outlined',
  size = 'md',
  fullWidth = true,
  required = false,
  showPasswordToggle = false,
  secureTextEntry,
  style,
  ...textInputProps
}: InputProps) => {
  const { colors, spacing, baseFontSize, borderRadius, getFontSize } = useApp();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = secureTextEntry || showPasswordToggle;
  const actualSecureTextEntry = isPassword && !isPasswordVisible;

  const getSizeStyle = () => {
    const sizes = {
      sm: {
        height: 36,
        fontSize: getFontSize(baseFontSize.sm),
        paddingHorizontal: spacing.sm,
        iconSize: 18
      },
      md: {
        height: 44,
        fontSize: getFontSize(baseFontSize.md),
        paddingHorizontal: spacing.md,
        iconSize: 20
      },
      lg: {
        height: 52,
        fontSize: getFontSize(baseFontSize.lg),
        paddingHorizontal: spacing.md,
        iconSize: 24
      }
    };
    return sizes[size];
  };

  const getVariantStyle = (): ViewStyle => {
    const baseStyle = {
      borderRadius: borderRadius.md
    };

    switch (variant) {
      case 'outlined':
        return {
          ...baseStyle,
          borderWidth: 1,
          borderColor: error ? '#FF3B30' : isFocused ? colors.primary : colors.border,
          backgroundColor: disabled ? colors.card : colors.background
        };
      case 'filled':
        return {
          ...baseStyle,
          borderWidth: 0,
          borderBottomWidth: 2,
          borderBottomColor: error ? '#FF3B30' : isFocused ? colors.primary : 'transparent',
          backgroundColor: colors.card
        };
      case 'underlined':
        return {
          borderRadius: 0,
          borderWidth: 0,
          borderBottomWidth: 1,
          borderBottomColor: error ? '#FF3B30' : isFocused ? colors.primary : colors.border,
          backgroundColor: 'transparent'
        };
      default:
        return baseStyle;
    }
  };

  const sizeStyle = getSizeStyle();

  return (
    <View style={[styles.container, fullWidth && styles.fullWidth, containerStyle]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.text, fontSize: getFontSize(baseFontSize.sm) }]}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        </View>
      )}

      <View
        style={[
          styles.inputContainer,
          getVariantStyle(),
          { height: sizeStyle.height },
          disabled && styles.disabled,
          error && styles.errorBorder
        ]}
      >
        {leftIcon && (
          <View style={[styles.iconContainer, { marginLeft: spacing.sm }]}>
            {leftIcon}
          </View>
        )}

        <TextInput
          style={[
            styles.input,
            {
              fontSize: sizeStyle.fontSize,
              paddingHorizontal: leftIcon ? spacing.xs : sizeStyle.paddingHorizontal,
              color: colors.text
            },
            inputStyle,
            style
          ]}
          placeholderTextColor={colors.textSecondary}
          editable={!disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={actualSecureTextEntry}
          {...textInputProps}
        />

        {showPasswordToggle && isPassword && (
          <TouchableOpacity
            style={[styles.iconContainer, { marginRight: spacing.sm }]}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            accessibilityLabel={isPasswordVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={sizeStyle.iconSize}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {rightIcon && !showPasswordToggle && (
          <View style={[styles.iconContainer, { marginRight: spacing.sm }]}>
            {rightIcon}
          </View>
        )}
      </View>

      {(error || helperText) && (
        <Text
          style={[
            styles.helperText,
            {
              color: error ? '#FF3B30' : colors.textSecondary,
              fontSize: getFontSize(baseFontSize.xs)
            }
          ]}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16
  },
  fullWidth: {
    width: '100%'
  },
  labelContainer: {
    marginBottom: 6
  },
  label: {
    fontWeight: '500'
  },
  required: {
    color: '#FF3B30'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden'
  },
  input: {
    flex: 1,
    height: '100%'
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  disabled: {
    opacity: 0.5
  },
  errorBorder: {
    borderColor: '#FF3B30'
  },
  helperText: {
    marginTop: 4,
    marginLeft: 4
  }
});

export default Input;