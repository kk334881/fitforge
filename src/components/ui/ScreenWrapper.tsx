import React from 'react';
import { View, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme } from '@/constants/theme';

interface Props {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: object;
}

export default function ScreenWrapper({ children, scrollable = true, style }: Props) {
  const theme = useTheme();
  const content = (
    <View style={[styles.container, { backgroundColor: theme.background }, style]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {scrollable ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, padding: 16 },
  scrollContent: { flexGrow: 1 },
});
