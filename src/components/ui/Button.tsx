import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  style?: object;
  testID?: string;
}

export default function Button({ title, onPress, variant = 'primary', size = 'md', disabled, loading, style, testID }: Props) {
  const theme = useTheme();

  const bgColors: Record<Variant, string> = {
    primary: theme.primary,
    secondary: theme.secondary,
    outline: 'transparent',
    danger: theme.danger,
    ghost: 'transparent',
  };

  const textColors: Record<Variant, string> = {
    primary: '#fff',
    secondary: '#fff',
    outline: theme.primary,
    danger: '#fff',
    ghost: theme.primary,
  };

  const sizes: Record<Size, { padding: number; fontSize: number }> = {
    sm: { padding: Spacing.sm, fontSize: FontSize.sm },
    md: { padding: Spacing.md, fontSize: FontSize.md },
    lg: { padding: Spacing.lg, fontSize: FontSize.lg },
  };

  const s = sizes[size];

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: bgColors[variant],
          paddingVertical: s.padding,
          borderRadius: BorderRadius.lg,
          borderWidth: variant === 'outline' ? 2 : 0,
          borderColor: variant === 'outline' ? theme.primary : 'transparent',
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColors[variant]} />
      ) : (
        <Text style={[styles.text, { color: textColors[variant], fontSize: s.fontSize, fontWeight: FontWeight.semibold }]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  text: {
    textAlign: 'center',
  },
});
