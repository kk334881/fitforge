import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme, Spacing, BorderRadius } from '@/constants/theme';

interface Props {
  children: React.ReactNode;
  style?: object;
  onPress?: () => void;
}

export default function Card({ children, style }: Props) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderRadius: BorderRadius.lg,
          shadowColor: theme.text,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
