import React from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import { useTheme, Spacing, BorderRadius, FontSize } from '@/constants/theme';

interface Props {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
  testID?: string;
}

export default function Input({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
  error,
  multiline,
  numberOfLines,
  testID,
}: Props) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>}
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            color: theme.text,
            borderColor: error ? theme.danger : theme.border,
            borderRadius: BorderRadius.md,
            height: multiline ? numberOfLines ? numberOfLines * 24 : 80 : 48,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
      />
      {error && <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: { marginBottom: Spacing.xs, fontSize: FontSize.sm, fontWeight: '500' },
  input: {
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
  },
  error: { marginTop: Spacing.xs, fontSize: FontSize.sm },
});
