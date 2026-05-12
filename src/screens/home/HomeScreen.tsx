import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, startOfWeek, addDays, subDays } from 'date-fns';
import { ScreenWrapper, Button, Card } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { useAuth } from '@/hooks';
import { planRepo, workoutRepo, catalogRepo } from '@/services/db';
import { EnrolledPlan, WorkoutSession, PersonalRecord } from '@/types';
import { RootStackParamList } from '@/app/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function calculateStreak(sessions: WorkoutSession[]): number {
  const completedDates = new Set(
    sessions
      .filter((s) => s.status === 'completed')
      .map((s) => format(new Date(s.startedAt), 'yyyy-MM-dd'))
  );
  if (completedDates.size === 0) return 0;

  let streak = 0;
  let check = new Date();
  while (true) {
    const dateStr = format(check, 'yyyy-MM-dd');
    if (completedDates.has(dateStr)) {
      streak++;
      check = subDays(check, 1);
    } else {
      break;
    }
  }
  return streak;
}

export default function HomeScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const [enrolledPlans, setEnrolledPlans] = useState<EnrolledPlan[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>([]);
  const [hydration, setHydration] = useState(0);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [plans, sess, prs] = await Promise.all([
        planRepo.getEnrolled(user.id),
        workoutRepo.getSessions(user.id, 50),
        workoutRepo.getPersonalRecords(user.id),
      ]);

      setEnrolledPlans(plans);

      const completedSessions = sess.filter((s) => s.status === 'completed');
      setSessions(completedSessions);

      const recentPrs = prs.slice(0, 3);
      const namedPrs = await Promise.all(
        recentPrs.map(async (pr) => {
          if (pr.exerciseName) return pr;
          const ex = await catalogRepo.getExerciseById(pr.exerciseId);
          return { ...pr, exerciseName: ex?.name || pr.exerciseId };
        })
      );
      setPersonalRecords(namedPrs);

      const hyd = await AsyncStorage.getItem('hydration_glasses');
      setHydration(hyd ? parseInt(hyd, 10) : 0);

      setStreak(calculateStreak(completedSessions));
    } catch (e) {
      console.error('Home load error:', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    AsyncStorage.setItem('hydration_glasses', String(hydration));
  }, [hydration]);

  const today = new Date();
  const dateString = format(today, 'EEEE, MMMM do');
  const hour = today.getHours();
  let greeting = 'Good morning';
  if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
  else if (hour >= 17) greeting = 'Good evening';

  const activePlan = enrolledPlans.find((p) => p.status === 'active');

  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
  const completedDates = new Set(
    sessions.map((s) => format(new Date(s.startedAt), 'yyyy-MM-dd'))
  );
  const dayCompletions = weekDays.map((d) => completedDates.has(format(d, 'yyyy-MM-dd')));

  const handleQuickStart = () => {
    navigation.navigate('ActiveWorkout', {});
  };

  const handleStartPlan = () => {
    navigation.navigate('ActiveWorkout', {});
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <Text style={{ color: theme.textMuted }}>Loading...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>
            {greeting}, {user?.name?.split(' ')[0] || 'User'}
          </Text>
          <Text style={[styles.date, { color: theme.text }]}>{dateString}</Text>
        </View>
        {streak > 0 && (
          <View style={[styles.streakBadge, { backgroundColor: theme.surfaceVariant }]}>
            <Text style={{ color: theme.accent, fontWeight: FontWeight.bold }}>
              🔥 {streak}
            </Text>
          </View>
        )}
      </View>

      {/* Today's Plan */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Today's Plan</Text>
        {activePlan ? (
          <>
            <Text style={[styles.planName, { color: theme.text }]}>
              {activePlan.planName}
            </Text>
            <Text style={[styles.planMeta, { color: theme.textSecondary }]}>
              Week {activePlan.currentWeek} · Day {activePlan.currentDay}
            </Text>
            <Button
              title="Start Workout"
              onPress={handleStartPlan}
              style={{ marginTop: Spacing.md }}
            />
          </>
        ) : (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No active plan. Enroll in a plan to get started.
          </Text>
        )}
      </Card>

      {/* Weekly Rings */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>This Week</Text>
        <View style={styles.weekRow}>
          {weekDays.map((d, i) => (
            <View key={i} style={styles.dayColumn}>
              <View
                style={[
                  styles.dayCircle,
                  {
                    backgroundColor: dayCompletions[i]
                      ? theme.primary
                      : 'transparent',
                    borderColor: dayCompletions[i] ? theme.primary : theme.border,
                  },
                ]}
              />
              <Text style={[styles.dayLabel, { color: theme.textSecondary }]}>
                {format(d, 'EEE')}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Recent PRs */}
      {personalRecords.length > 0 && (
        <Card>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Recent PRs</Text>
          {personalRecords.map((pr) => (
            <View key={pr.id} style={styles.prRow}>
              <Text style={[styles.prText, { color: theme.text }]}>
                {pr.exerciseName} — {pr.value} {pr.metric.replace(/_/g, ' ')}
              </Text>
            </View>
          ))}
        </Card>
      )}

      {/* Hydration */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Hydration</Text>
        <View style={styles.hydrationRow}>
          <TouchableOpacity
            onPress={() => setHydration((h) => Math.max(0, h - 1))}
            style={[styles.hydrationButton, { backgroundColor: theme.surfaceVariant }]}
          >
            <Text style={{ color: theme.text, fontSize: FontSize.lg }}>−</Text>
          </TouchableOpacity>
          <Text style={[styles.hydrationCount, { color: theme.primary }]}>
            {hydration} glasses
          </Text>
          <TouchableOpacity
            onPress={() => setHydration((h) => h + 1)}
            style={[styles.hydrationButton, { backgroundColor: theme.surfaceVariant }]}
          >
            <Text style={{ color: theme.text, fontSize: FontSize.lg }}>+</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Quick Start */}
      <Button
        title="Quick Start Workout"
        onPress={handleQuickStart}
        variant="secondary"
        size="lg"
        style={{ marginTop: Spacing.md, marginBottom: Spacing.xl }}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xs,
  },
  date: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  streakBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    marginLeft: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.md,
  },
  planName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  planMeta: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginVertical: Spacing.md,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayColumn: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
  dayLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  prRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  prText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  hydrationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  hydrationButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hydrationCount: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    minWidth: 100,
    textAlign: 'center',
  },
});
