import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme, Spacing, BorderRadius, FontSize } from '@/constants/theme';

interface Props {
  text: string;
  color?: string;
  style?: object;
}

export default function Badge({ text, color, style }: Props) {
  const theme = useTheme();
  const bgColor = color || theme.primary;

  return (
    <View style={[styles.badge, { backgroundColor: bgColor + '20' }, style]}>
      <Text style={[styles.text, { color: bgColor }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  text: { fontSize: FontSize.xs, fontWeight: '600' },
});
