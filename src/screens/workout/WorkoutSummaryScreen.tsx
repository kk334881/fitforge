import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/app/navigation/types';
import { ScreenWrapper, Button, Input } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutStore } from '@/stores';
import { useProgressStore } from '@/stores';
import { workoutRepo } from '@/services/db';
import { generateId } from '@/utils/id';
import { WorkoutSession, PersonalRecord } from '@/types';
import { Ionicons } from '@expo/vector-icons';

type Route = RouteProp<RootStackParamList, 'WorkoutSummary'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;

interface SessionStats {
  totalSets: number;
  totalVolumeKg: number;
  durationSecs: number;
}

interface NewPR {
  exerciseId: string;
  exerciseName: string;
  metric: PersonalRecord['metric'];
  value: number;
}

function StarRating({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.starRow}>
      <Text style={[styles.starLabel, { color: theme.textSecondary }]}>{label}</Text>
      <View style={styles.stars}>
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < value;
          return (
            <TouchableOpacity
              key={i}
              activeOpacity={0.7}
              onPress={() => onChange(i + 1)}
              style={{ marginHorizontal: Spacing.xs }}
            >
              <Ionicons
                name={filled ? 'star' : 'star-outline'}
                size={32}
                color={filled ? theme.accent : theme.border}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function WorkoutSummaryScreen() {
  const theme = useTheme();
  const route = useRoute<Route>();
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const { reset } = useWorkoutStore();
  const { setPersonalRecords, personalRecords } = useProgressStore();

  const { sessionId } = route.params;

  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [stats, setStats] = useState<SessionStats>({ totalSets: 0, totalVolumeKg: 0, durationSecs: 0 });
  const [newPRs, setNewPRs] = useState<NewPR[]>([]);
  const [energy, setEnergy] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [s, allSets, prs] = await Promise.all([
        workoutRepo.getSession(sessionId),
        workoutRepo.getSets(sessionId),
        workoutRepo.getPersonalRecords(user.id),
      ]);
      if (!s) return;
      setSession(s);

      const totalSets = allSets.length;
      const totalVolumeKg = allSets.reduce((sum, set) => {
        return sum + (set.reps || 0) * (set.weightKg || 0);
      }, 0);
      const durationSecs =
        s.durationSecs ??
        (allSets.length > 0
          ? Math.max(
              0,
              Math.floor(
                (new Date(allSets[allSets.length - 1].completedAt).getTime() -
                  new Date(s.startedAt).getTime()) /
                  1000
              )
            )
          : 0);
      setStats({ totalSets, totalVolumeKg, durationSecs });

      // Detect PRs
      const exerciseMap = new Map<
        string,
        { name: string; maxWeight: number; maxReps: number; maxVolume: number }
      >();
      for (const set of allSets) {
        const ex = exerciseMap.get(set.exerciseId) || {
          name: set.exerciseName,
          maxWeight: 0,
          maxReps: 0,
          maxVolume: 0,
        };
        ex.maxWeight = Math.max(ex.maxWeight, set.weightKg || 0);
        ex.maxReps = Math.max(ex.maxReps, set.reps || 0);
        ex.maxVolume = Math.max(ex.maxVolume, (set.reps || 0) * (set.weightKg || 0));
        exerciseMap.set(set.exerciseId, ex);
      }

      const detected: NewPR[] = [];
      for (const [exerciseId, data] of exerciseMap.entries()) {
        const existingWeight = prs.find(
          (p) => p.exerciseId === exerciseId && p.metric === 'max_weight_kg'
        );
        const existingReps = prs.find(
          (p) => p.exerciseId === exerciseId && p.metric === 'max_reps'
        );
        const existingVolume = prs.find(
          (p) => p.exerciseId === exerciseId && p.metric === 'max_volume'
        );

        if (data.maxWeight > 0 && (!existingWeight || data.maxWeight > existingWeight.value)) {
          detected.push({
            exerciseId,
            exerciseName: data.name,
            metric: 'max_weight_kg',
            value: data.maxWeight,
          });
        }
        if (data.maxReps > 0 && (!existingReps || data.maxReps > existingReps.value)) {
          detected.push({
            exerciseId,
            exerciseName: data.name,
            metric: 'max_reps',
            value: data.maxReps,
          });
        }
        if (data.maxVolume > 0 && (!existingVolume || data.maxVolume > existingVolume.value)) {
          detected.push({
            exerciseId,
            exerciseName: data.name,
            metric: 'max_volume',
            value: data.maxVolume,
          });
        }
      }
      setNewPRs(detected);
    }
    load();
  }, [sessionId, user]);

  const handleDone = async () => {
    if (!session || !user) return;
    try {
      setSaving(true);
      const endedAt = new Date().toISOString();
      await workoutRepo.updateSession(session.id, {
        status: 'completed',
        endedAt,
        durationSecs: stats.durationSecs,
        totalVolumeKg: stats.totalVolumeKg,
        energyRating: energy,
        difficultyRating: difficulty,
        notes: notes.trim() || undefined,
      });

      const newRecords: PersonalRecord[] = [];
      for (const pr of newPRs) {
        const record: PersonalRecord = {
          id: generateId(),
          userId: user.id,
          exerciseId: pr.exerciseId,
          exerciseName: pr.exerciseName,
          metric: pr.metric,
          value: pr.value,
          achievedAt: endedAt,
          sessionId: session.id,
        };
        await workoutRepo.savePersonalRecord(record);
        newRecords.push(record);
      }

      setPersonalRecords([...personalRecords, ...newRecords]);
      reset();
      navigation.navigate('Main', { screen: 'Home' });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to save workout. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0)
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.header, { color: theme.text }]}>WORKOUT COMPLETE 🎉</Text>

        <View
          style={[
            styles.statsCard,
            { backgroundColor: theme.surface, borderRadius: BorderRadius.lg },
          ]}
        >
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {formatTime(stats.durationSecs)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Time</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.primary }]}>{stats.totalSets}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Sets</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {Math.round(stats.totalVolumeKg)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Volume (kg)</Text>
            </View>
          </View>
        </View>

        {newPRs.length > 0 && (
          <View
            style={[
              styles.prCard,
              { backgroundColor: theme.surface, borderRadius: BorderRadius.lg },
            ]}
          >
            <Text style={[styles.prTitle, { color: theme.text }]}>New Personal Records 🏆</Text>
            {newPRs.map((pr, i) => (
              <View key={i} style={styles.prItem}>
                <Ionicons name="trophy" size={18} color={theme.accent} />
                <Text style={[styles.prText, { color: theme.textSecondary }]}>
                  {pr.exerciseName} — {pr.metric.replace(/_/g, ' ')}: {pr.value}
                </Text>
              </View>
            ))}
          </View>
        )}

        <StarRating
          label="Energy"
          value={energy}
          onChange={(v) => setEnergy(v as 1 | 2 | 3 | 4 | 5)}
        />
        <StarRating
          label="Difficulty"
          value={difficulty}
          onChange={(v) => setDifficulty(v as 1 | 2 | 3 | 4 | 5)}
        />

        <Input
          label="Notes"
          placeholder="How did it go?"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        <Button testID="workout-summary-done" title="Done" onPress={handleDone} loading={saving} size="lg" />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  statsCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  statLabel: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  prCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  prTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  prItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  prText: {
    fontSize: FontSize.md,
    marginLeft: Spacing.sm,
  },
  starRow: {
    marginBottom: Spacing.lg,
  },
  starLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
