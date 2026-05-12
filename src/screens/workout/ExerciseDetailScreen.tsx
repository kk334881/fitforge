import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/app/navigation/types';
import { ScreenWrapper, Button, Badge } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useCatalogStore } from '@/stores';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutStore } from '@/stores';
import { catalogRepo } from '@/services/db';
import { workoutRepo } from '@/services/db';
import { generateId } from '@/utils/id';
import { Exercise, WorkoutSession } from '@/types';
import { Ionicons } from '@expo/vector-icons';

type Route = RouteProp<RootStackParamList, 'ExerciseDetail'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;

const DIFFICULTY_LABELS = ['Beginner', 'Easy', 'Intermediate', 'Hard', 'Advanced'];

export default function ExerciseDetailScreen() {
  const theme = useTheme();
  const route = useRoute<Route>();
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const { startSession } = useWorkoutStore();
  const { favorites, toggleFavorite } = useCatalogStore();

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);

  const { exerciseId } = route.params;

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const ex = await catalogRepo.getExerciseById(exerciseId);
        if (mounted) setExercise(ex);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [exerciseId]);

  const isFavorite = exercise ? favorites.has(exercise.id) : false;

  const handleToggleFavorite = () => {
    if (exercise) toggleFavorite(exercise.id);
  };

  const handleStartExercise = async () => {
    if (!user || !exercise) return;
    const session: WorkoutSession = {
      id: generateId(),
      userId: user.id,
      name: exercise.name,
      status: 'in_progress',
      startedAt: new Date().toISOString(),
      equipmentUsed: exercise.equipmentRequired,
      source: 'manual',
    };
    startSession(session, [
      { exercise, plannedSets: 3, completedSets: [] },
    ]);
    await workoutRepo.createSession(session);
    navigation.navigate('ActiveWorkout', { sessionId: session.id });
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <Text style={{ color: theme.text }}>Loading...</Text>
      </ScreenWrapper>
    );
  }

  if (!exercise) {
    return (
      <ScreenWrapper>
        <Text style={{ color: theme.text }}>Exercise not found.</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: theme.text }]}>{exercise.name}</Text>
          <TouchableOpacity onPress={handleToggleFavorite} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={28}
              color={isFavorite ? theme.danger : theme.textMuted}
            />
          </TouchableOpacity>
        </View>

        {exercise.aliases.length > 0 && (
          <Text style={[styles.aliases, { color: theme.textSecondary }]}>
            Also known as: {exercise.aliases.join(', ')}
          </Text>
        )}

        <View style={styles.badges}>
          <Badge
            text={exercise.category.charAt(0).toUpperCase() + exercise.category.slice(1)}
            color={theme.primary}
          />
          <Badge
            text={DIFFICULTY_LABELS[exercise.difficulty - 1] || 'Intermediate'}
            color={theme.accent}
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface, borderRadius: BorderRadius.lg }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Muscles</Text>
          <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
            <Text style={{ fontWeight: FontWeight.semibold }}>Primary: </Text>
            {exercise.primaryMuscles.join(', ')}
          </Text>
          {exercise.secondaryMuscles.length > 0 && (
            <Text style={[styles.bodyText, { color: theme.textSecondary, marginTop: Spacing.xs }]}>
              <Text style={{ fontWeight: FontWeight.semibold }}>Secondary: </Text>
              {exercise.secondaryMuscles.join(', ')}
            </Text>
          )}
        </View>

        {exercise.equipmentRequired.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.surface, borderRadius: BorderRadius.lg }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Equipment</Text>
            <View style={styles.equipmentTags}>
              {exercise.equipmentRequired.map((eq) => (
                <Badge key={eq} text={eq} color={theme.secondary} />
              ))}
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: theme.surface, borderRadius: BorderRadius.lg }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Instructions</Text>
          {exercise.instructions.map((step, i) => (
            <View key={i} style={styles.listItem}>
              <Text style={[styles.listNumber, { color: theme.primary }]}>{i + 1}.</Text>
              <Text style={[styles.listText, { color: theme.textSecondary }]}>{step}</Text>
            </View>
          ))}
        </View>

        {exercise.commonMistakes.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.surface, borderRadius: BorderRadius.lg }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Common Mistakes</Text>
            {exercise.commonMistakes.map((m, i) => (
              <View key={i} style={styles.listItem}>
                <Text style={[styles.bullet, { color: theme.danger }]}>•</Text>
                <Text style={[styles.listText, { color: theme.textSecondary }]}>{m}</Text>
              </View>
            ))}
          </View>
        )}

        {exercise.tips.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.surface, borderRadius: BorderRadius.lg }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Tips</Text>
            {exercise.tips.map((t, i) => (
              <View key={i} style={styles.listItem}>
                <Text style={[styles.bullet, { color: theme.success }]}>•</Text>
                <Text style={[styles.listText, { color: theme.textSecondary }]}>{t}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.actions}>
          <Button title="Start Exercise" onPress={handleStartExercise} size="lg" />
          <View style={{ height: Spacing.md }} />
          <Button title="Watch Video" onPress={() => {}} variant="outline" disabled size="lg" />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  name: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    flex: 1,
    marginRight: Spacing.sm,
  },
  aliases: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
  },
  badges: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  section: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  bodyText: {
    fontSize: FontSize.md,
  },
  equipmentTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  listNumber: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginRight: Spacing.sm,
    minWidth: 24,
  },
  bullet: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginRight: Spacing.sm,
    minWidth: 12,
  },
  listText: {
    fontSize: FontSize.md,
    flex: 1,
  },
  actions: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
});
