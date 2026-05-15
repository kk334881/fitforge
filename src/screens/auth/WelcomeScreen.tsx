import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenWrapper, Button } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight } from '@/constants/theme';
import { useAuth } from '@/hooks';
import { AuthStackParamList } from '@/app/navigation/types';
import { isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export default function WelcomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { signIn, isOnboarding } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signIn();
    } catch (error) {
      if (isErrorWithCode(error)) {
        if (error.code === statusCodes.IN_PROGRESS) {
          return; // sign-in already in progress
        }
        if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          Alert.alert('Google Play Services required', 'Please update Google Play Services and try again.');
          return;
        }
      }
      Alert.alert('Sign in failed', 'Could not sign in with Google. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  useEffect(() => {
    if (isOnboarding) {
      navigation.navigate('Onboarding');
    }
  }, [isOnboarding, navigation]);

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
          {isSigningIn ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={theme.primary} />
              <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                Signing in...
              </Text>
            </View>
          ) : (
            <Button
              testID="welcome-signin-button"
              title="Continue with Google"
              onPress={handleSignIn}
              variant="primary"
              size="lg"
            />
          )}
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    fontSize: FontSize.md,
  },
});
