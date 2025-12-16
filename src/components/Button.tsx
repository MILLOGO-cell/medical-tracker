import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ViewStyle, 
  TextStyle,
  View,
  Platform
} from 'react-native';
import { useApp } from '../hooks/useApp';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  rounded?: boolean;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  accessibilityLabel?: string;
  testID?: string;
}

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  rounded = false,
  style,
  textStyle,
  accessibilityLabel,
  testID
}: ButtonProps) => {
  const { colors, spacing, baseFontSize, borderRadius, getFontSize } = useApp();

  const getVariantStyle = (): ViewStyle => {
    const styles: Record<string, ViewStyle> = {
      primary: {
        backgroundColor: disabled ? colors.textSecondary : colors.primary,
        borderColor: 'transparent',
        borderWidth: 0
      },
      secondary: {
        backgroundColor: disabled ? colors.card : colors.card,
        borderColor: colors.primary,
        borderWidth: 2
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: disabled ? colors.border : colors.primary,
        borderWidth: 1
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        borderWidth: 0
      },
      danger: {
        backgroundColor: disabled ? colors.textSecondary : '#FF3B30',
        borderColor: 'transparent',
        borderWidth: 0
      }
    };
    return styles[variant] || styles.primary;
  };

  const getSizeStyle = (): ViewStyle => {
    const sizes: Record<string, ViewStyle> = {
      xs: {
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        minHeight: 32
      },
      sm: {
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        minHeight: 36
      },
      md: {
        paddingVertical: spacing.sm + 2,
        paddingHorizontal: spacing.lg,
        minHeight: 44
      },
      lg: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        minHeight: 52
      },
      xl: {
        paddingVertical: spacing.md + 4,
        paddingHorizontal: spacing.xl + 8,
        minHeight: 60
      }
    };
    return sizes[size] || sizes.md;
  };

  const getTextColor = (): string => {
    if (disabled) return colors.textSecondary;
    
    switch (variant) {
      case 'primary':
      case 'danger':
        return '#FFFFFF';
      case 'secondary':
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.text;
    }
  };

  const getTextSize = (): number => {
    const baseSizes: Record<string, number> = {
      xs: baseFontSize.xs,
      sm: baseFontSize.sm,
      md: baseFontSize.md,
      lg: baseFontSize.lg,
      xl: baseFontSize.xl
    };
    return getFontSize(baseSizes[size] || baseFontSize.md);
  };

  const getBorderRadius = (): number => {
    if (rounded) return 999;
    
    const radiuses: Record<string, number> = {
      xs: borderRadius.sm,
      sm: borderRadius.sm,
      md: borderRadius.md,
      lg: borderRadius.lg,
      xl: borderRadius.lg
    };
    return radiuses[size] || borderRadius.md;
  };

  const getShadowStyle = (): ViewStyle => {
    if (variant === 'ghost' || variant === 'outline') return {};
    
    return Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: disabled ? 0 : 0.15,
        shadowRadius: 4
      },
      android: {
        elevation: disabled ? 0 : 3
      },
      default: {}
    }) as ViewStyle;
  };

  const iconSpacing = size === 'xs' ? spacing.xs : size === 'sm' ? spacing.sm : spacing.sm + 2;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyle(),
        getSizeStyle(),
        getShadowStyle(),
        { borderRadius: getBorderRadius() },
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size={size === 'xs' || size === 'sm' ? 'small' : 'small'} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <View style={[styles.iconContainer, { marginRight: iconSpacing }]}>
              {icon}
            </View>
          )}
          
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: getTextSize()
              },
              textStyle
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
          
          {icon && iconPosition === 'right' && (
            <View style={[styles.iconContainer, { marginLeft: iconSpacing }]}>
              {icon}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden'
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  text: {
    fontWeight: '600',
    textAlign: 'center'
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  disabled: {
    opacity: 0.5
  },
  fullWidth: {
    width: '100%'
  }
});

export default Button;