import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper, Button } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight } from '@/constants/theme';
import { useAuth } from '@/hooks';
import { UserProfile } from '@/types';

const mockUser: UserProfile = {
  id: 'mock-user-123',
  email: 'user@example.com',
  name: 'Demo User',
  fitnessGoals: [],
  equipmentIds: [],
  units: 'metric',
  restTimerDefault: 90,
  driveEnabled: false,
  lastSyncedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export default function WelcomeScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();

  const handleSignIn = async () => {
    await signIn(mockUser);
  };

  return (
    <ScreenWrapper scrollable={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.primary }]}>FitForge</Text>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>
            Get Fit. Stay Private.
          </Text>
        </View>
        <View style={styles.footer}>
          <Button
            title="Continue with Google"
            onPress={handleSignIn}
            variant="primary"
            size="lg"
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: Spacing.xl,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  tagline: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
  },
  footer: {
    width: '100%',
  },
});
