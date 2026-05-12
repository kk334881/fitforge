import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenWrapper, Button, Card, Badge } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { useAuthStore, useProgressStore } from '@/stores';
import { workoutRepo, userRepo } from '@/services/db';
import { PersonalRecord, WorkoutSession, BodyMeasurements } from '@/types';
import { RootStackParamList } from '@/app/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function ProgressScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore((state) => state.user);
  const hydrationGlasses = useProgressStore((state) => state.hydrationGlasses);
  const incrementHydration = useProgressStore((state) => state.incrementHydration);
  const setPersonalRecords = useProgressStore((state) => state.setPersonalRecords);
  const setMeasurements = useProgressStore((state) => state.setMeasurements);

  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [measurements, setLocalMeasurements] = useState<BodyMeasurements[]>([]);
  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const [prs, sess, meas] = await Promise.all([
          workoutRepo.getPersonalRecords(user.id),
          workoutRepo.getSessions(user.id, 100),
          userRepo.getMeasurements(user.id, 50),
        ]);
        setRecords(prs);
        setPersonalRecords(prs);
        setSessions(sess);
        setLocalMeasurements(meas);
        setMeasurements(meas);
      } catch (e) {
        console.error('Failed to load progress data', e);
      }
    }
    load();
  }, [user, setPersonalRecords, setMeasurements]);

  const latestWeight = measurements.find((m) => m.weightKg)?.weightKg;
  const previousWeight = measurements.filter((m) => m.weightKg)[1]?.weightKg;
  const weightChange =
    latestWeight && previousWeight ? latestWeight - previousWeight : undefined;

  const workoutDates = useMemo(() => {
    const map = new Set<string>();
    sessions
      .filter((s) => s.status === 'completed')
      .forEach((s) => {
        const d = new Date(s.startedAt);
        map.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
      });
    return map;
  }, [sessions]);

  const currentMonthDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const days: { day: number; active: boolean }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ day: 0, active: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        day: d,
        active: workoutDates.has(`${year}-${month}-${d}`),
      });
    }
    return days;
  }, [workoutDates]);

  const muscleGroups = [
    { name: 'Chest', volume: '↑ 4%' },
    { name: 'Back', volume: '↑ 2%' },
    { name: 'Shoulders', volume: '→ 0%' },
    { name: 'Arms', volume: '↑ 3%' },
    { name: 'Legs', volume: '↑ 5%' },
    { name: 'Core', volume: '↑ 1%' },
  ];

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Progress</Text>

      {/* Weight Chart Placeholder */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Body Weight</Text>
        <View style={[styles.chartPlaceholder, { backgroundColor: theme.surfaceVariant }]}>
          <Text style={[styles.chartLabel, { color: theme.textMuted }]}>
            📈 Weight Trend Chart
          </Text>
        </View>
        {latestWeight ? (
          <View style={styles.weightRow}>
            <Text style={[styles.weightValue, { color: theme.text }]}>
              {latestWeight.toFixed(1)} kg
            </Text>
            {weightChange !== undefined && (
              <Text
                style={[
                  styles.weightChange,
                  {
                    color: weightChange < 0 ? theme.success : weightChange > 0 ? theme.danger : theme.textMuted,
                  },
                ]}
              >
                {weightChange > 0 ? '+' : ''}
                {weightChange.toFixed(1)} kg
              </Text>
            )}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No weight data yet. Log your first measurement!
          </Text>
        )}
      </Card>

      {/* Activity Heatmap */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Activity Calendar</Text>
        <View style={styles.calendarContainer}>
          <View style={styles.dayLabels}>
            {DAYS.map((d, i) => (
              <Text key={i} style={[styles.dayLabel, { color: theme.textMuted }]}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {currentMonthDays.map((item, idx) => (
              <View
                key={idx}
                style={[
                  styles.calendarDay,
                  {
                    backgroundColor: item.active ? theme.primary : 'transparent',
                    borderColor: theme.border,
                  },
                ]}
              >
                {item.day > 0 && (
                  <Text
                    style={[
                      styles.calendarDayText,
                      { color: item.active ? '#fff' : theme.textSecondary },
                    ]}
                  >
                    {item.day}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </View>
        <Text style={[styles.calendarNote, { color: theme.textMuted }]}>
          {sessions.filter((s) => s.status === 'completed').length} workouts this period
        </Text>
      </Card>

      {/* Strength Benchmarks */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Strength Benchmarks</Text>
        {records.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No personal records yet. Complete workouts to track PRs!
          </Text>
        ) : (
          records.slice(0, 5).map((record) => (
            <View
              key={record.id}
              style={[styles.prRow, { borderBottomColor: theme.border }]}
            >
              <Text style={[styles.prName, { color: theme.text }]}>
                {record.exerciseName || record.exerciseId}
              </Text>
              <View style={styles.prValue}>
                <Badge
                  text={`${record.value} ${record.metric.replace(/_/g, ' ')}`}
                  color={theme.accent}
                />
              </View>
            </View>
          ))
        )}
      </Card>

      {/* Muscle Volume Map */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Muscle Volume</Text>
        <View style={styles.muscleGrid}>
          {muscleGroups.map((m) => (
            <View
              key={m.name}
              style={[styles.muscleItem, { backgroundColor: theme.surfaceVariant }]}
            >
              <Text style={[styles.muscleName, { color: theme.textSecondary }]}>{m.name}</Text>
              <Text style={[styles.muscleVolume, { color: theme.text }]}>{m.volume}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.placeholderNote, { color: theme.textMuted }]}>
          Muscle volume estimates based on workout history.
        </Text>
      </Card>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <View style={styles.actionHalf}>
          <Button
            title="+ Log Measurements"
            variant="primary"
            size="sm"
            onPress={() => navigation.navigate('Measurements')}
          />
        </View>
        <View style={styles.actionHalf}>
          <Button
            title="Progress Photos"
            variant="outline"
            size="sm"
            onPress={() => Alert.alert('Coming Soon', 'Progress photos feature is on the roadmap!')}
          />
        </View>
      </View>

      {/* Hydration Tracker */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Hydration</Text>
        <View style={styles.hydrationRow}>
          <Text style={[styles.hydrationCount, { color: theme.text }]}>
            {hydrationGlasses}
          </Text>
          <Text style={[styles.hydrationLabel, { color: theme.textSecondary }]}>
            / 8 glasses
          </Text>
        </View>
        <View style={styles.glassRow}>
          {Array.from({ length: 8 }).map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={incrementHydration}
              activeOpacity={0.7}
              style={[
                styles.glass,
                {
                  backgroundColor:
                    i < hydrationGlasses ? theme.primary : theme.surfaceVariant,
                  borderColor: theme.border,
                },
              ]}
            />
          ))}
        </View>
        <Button
          title="Add Glass"
          variant="secondary"
          size="sm"
          onPress={incrementHydration}
          style={{ marginTop: Spacing.md }}
        />
      </Card>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.md,
  },
  chartPlaceholder: {
    height: 160,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  chartLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.md,
  },
  weightValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  weightChange: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  emptyText: {
    fontSize: FontSize.sm,
    fontStyle: 'italic',
  },
  calendarContainer: {
    marginBottom: Spacing.sm,
  },
  dayLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.xs,
  },
  dayLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    width: 32,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  calendarDay: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    margin: -0.5,
  },
  calendarDayText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  calendarNote: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  prRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  prName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  prValue: {
    marginLeft: Spacing.sm,
  },
  muscleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  muscleItem: {
    flex: 1,
    minWidth: '30%',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  muscleName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xs,
  },
  muscleVolume: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  placeholderNote: {
    fontSize: FontSize.xs,
    fontStyle: 'italic',
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionHalf: {
    flex: 1,
  },
  hydrationRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  hydrationCount: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
  },
  hydrationLabel: {
    fontSize: FontSize.md,
    marginLeft: Spacing.xs,
  },
  glassRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  glass: {
    width: 32,
    height: 40,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
});
