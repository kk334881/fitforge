import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper, Button, Input, Card } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useAuthStore } from '@/stores';
import { usePlanStore } from '@/stores/planStore';
import { useWorkoutStore } from '@/stores/workoutStore';
import { RootStackParamList } from '@/app/navigation/types';
import { userRepo } from '@/services/db';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfileScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user, setUser, signOut } = useAuthStore();
  const { enrolledPlans } = usePlanStore();
  const { activeSession } = useWorkoutStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');

  const workoutsCompleted = activeSession?.status === 'completed' ? 1 : 0; // placeholder until workout history
  const currentStreak = 0; // placeholder
  const plansCount = enrolledPlans.length;

  const handleSaveProfile = async () => {
    if (!user) return;
    const updates = {
      name: editName,
      email: editEmail,
    };
    await userRepo.updateUser(user.id, updates);
    setUser({ ...user, ...updates });
    setIsEditing(false);
  };

  const handleSignOut = () => {
    signOut();
  };

  if (!user) {
    return (
      <ScreenWrapper>
        <Text style={[styles.title, { color: theme.text }]}>Profile</Text>
        <Text style={{ color: theme.textMuted }}>Not signed in.</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Profile</Text>

      <Card style={styles.profileCard}>
        <View style={styles.avatarRow}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={styles.nameColumn}>
            {isEditing ? (
              <>
                <Input
                  placeholder="Name"
                  value={editName}
                  onChangeText={setEditName}
                />
                <Input
                  placeholder="Email"
                  value={editEmail}
                  onChangeText={setEditEmail}
                  keyboardType="email-address"
                />
                <View style={styles.editActions}>
                  <Button title="Save" onPress={handleSaveProfile} size="sm" />
                  <View style={{ width: Spacing.sm }} />
                  <Button
                    title="Cancel"
                    variant="outline"
                    onPress={() => {
                      setEditName(user.name);
                      setEditEmail(user.email);
                      setIsEditing(false);
                    }}
                    size="sm"
                  />
                </View>
              </>
            ) : (
              <>
                <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
                <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
              </>
            )}
          </View>
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card style={[styles.statCard, { backgroundColor: theme.surfaceVariant }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{workoutsCompleted}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Workouts</Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: theme.surfaceVariant }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{currentStreak}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Day Streak</Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: theme.surfaceVariant }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{plansCount}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Plans</Text>
        </Card>
      </View>

      <Card>
        {!isEditing && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsEditing(true)}
            style={styles.menuItem}
          >
            <Ionicons name="create-outline" size={22} color={theme.primary} />
            <Text style={[styles.menuText, { color: theme.text }]}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Equipment')}
          style={styles.menuItem}
        >
          <Ionicons name="barbell-outline" size={22} color={theme.primary} />
          <Text style={[styles.menuText, { color: theme.text }]}>Equipment</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Settings')}
          style={styles.menuItem}
        >
          <Ionicons name="settings-outline" size={22} color={theme.primary} />
          <Text style={[styles.menuText, { color: theme.text }]}>Settings</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </TouchableOpacity>
      </Card>

      <Button
        title="Sign Out"
        variant="danger"
        onPress={handleSignOut}
        style={styles.signOutButton}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  profileCard: {
    marginBottom: Spacing.lg,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    color: '#fff',
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  nameColumn: {
    flex: 1,
  },
  name: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  email: {
    fontSize: FontSize.sm,
  },
  editActions: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  statValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  menuText: {
    flex: 1,
    fontSize: FontSize.md,
    marginLeft: Spacing.md,
  },
  signOutButton: {
    marginTop: Spacing.lg,
  },
});
