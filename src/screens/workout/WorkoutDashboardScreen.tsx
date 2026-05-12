import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/app/navigation/types';
import { ScreenWrapper, Button, Input } from '@/components/ui';
import ExerciseCard from '@/components/workout/ExerciseCard';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { workoutRepo, catalogRepo } from '@/services/db';
import { useWorkoutStore } from '@/stores';
import { generateId } from '@/utils/id';
import { Exercise, WorkoutSession } from '@/types';
import { EXERCISE_CATEGORIES } from '@/constants/exerciseCategories';
import { format } from 'date-fns';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function WorkoutDashboardScreen() {
  const theme = useTheme();
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const { startSession } = useWorkoutStore();

  const [recent, setRecent] = useState<WorkoutSession[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchRecent = useCallback(async () => {
    if (!user) return;
    try {
      setLoadingRecent(true);
      const sessions = await workoutRepo.getSessions(user.id, 5);
      setRecent(sessions);
    } finally {
      setLoadingRecent(false);
    }
  }, [user]);

  const fetchExercises = useCallback(async () => {
    try {
      setLoadingExercises(true);
      const opts: Parameters<typeof catalogRepo.getExercises>[0] = { limit: 50 };
      if (selectedCategory) opts.category = selectedCategory;
      if (searchQuery.trim().length > 0) opts.search = searchQuery.trim();
      const exs = await catalogRepo.getExercises(opts);
      setExercises(exs);
    } finally {
      setLoadingExercises(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const handleStartWorkout = async () => {
    if (!user) return;
    const session: WorkoutSession = {
      id: generateId(),
      userId: user.id,
      name: 'Quick Workout',
      status: 'in_progress',
      startedAt: new Date().toISOString(),
      equipmentUsed: [],
      source: 'manual',
    };
    startSession(session, []);
    await workoutRepo.createSession(session);
    navigation.navigate('ActiveWorkout', { sessionId: session.id });
  };

  const handleOpenExercise = (exerciseId: string) => {
    navigation.navigate('ExerciseDetail', { exerciseId });
  };

  const renderRecentItem = ({ item }: { item: WorkoutSession }) => (
    <View
      style={[
        styles.recentCard,
        {
          backgroundColor: theme.surface,
          borderRadius: BorderRadius.md,
          borderColor: theme.border,
          borderWidth: 1,
        },
      ]}
    >
      <Text style={[styles.recentName, { color: theme.text }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.recentMeta, { color: theme.textSecondary }]}>
        {format(new Date(item.startedAt), 'MMM d, yyyy')} ·{' '}
        {item.status === 'completed'
          ? 'Completed'
          : item.status === 'abandoned'
          ? 'Abandoned'
          : 'In Progress'}
      </Text>
      {item.totalVolumeKg !== undefined && (
        <Text style={[styles.recentMeta, { color: theme.textMuted }]}>
          Volume: {Math.round(item.totalVolumeKg)} kg
        </Text>
      )}
    </View>
  );

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Workout</Text>

      <View
        style={[
          styles.quickStartCard,
          { backgroundColor: theme.surface, borderRadius: BorderRadius.lg },
        ]}
      >
        <Text style={[styles.quickStartTitle, { color: theme.text }]}>Quick Start</Text>
        <Button title="Start Workout" onPress={handleStartWorkout} size="lg" />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Workouts</Text>
      {loadingRecent ? (
        <ActivityIndicator color={theme.primary} style={styles.loader} />
      ) : recent.length === 0 ? (
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          No recent workouts. Start one today!
        </Text>
      ) : (
        <FlatList
          data={recent}
          keyExtractor={(item) => item.id}
          renderItem={renderRecentItem}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recentList}
        />
      )}

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Exercise Catalog</Text>

      <Input
        placeholder="Search exercises..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <FlatList
        data={EXERCISE_CATEGORIES}
        keyExtractor={(item) => item.value}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item }) => {
          const selected = selectedCategory === item.value;
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setSelectedCategory(selected ? null : item.value)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: selected ? theme.primary : theme.surfaceVariant,
                  borderRadius: BorderRadius.full,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  { color: selected ? '#fff' : theme.text },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      {loadingExercises ? (
        <ActivityIndicator color={theme.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExerciseCard exercise={item} onPress={() => handleOpenExercise(item.id)} />
          )}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No exercises found.
            </Text>
          }
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  quickStartCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickStartTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  loader: {
    marginVertical: Spacing.lg,
  },
  emptyText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginVertical: Spacing.lg,
  },
  recentList: {
    paddingBottom: Spacing.sm,
  },
  recentCard: {
    width: 200,
    padding: Spacing.md,
    marginRight: Spacing.md,
  },
  recentName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  recentMeta: {
    fontSize: FontSize.xs,
  },
  categoryList: {
    marginBottom: Spacing.md,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
  },
  categoryChipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
