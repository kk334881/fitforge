import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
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
import { EXERCISE_CATEGORIES, MUSCLE_GROUPS, EQUIPMENT_CATEGORIES } from '@/constants/exerciseCategories';
import { format } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const LOGGING_TYPES = [
  { value: 'reps_weight', label: 'Reps + Weight' },
  { value: 'reps_only', label: 'Reps Only' },
  { value: 'duration', label: 'Duration' },
  { value: 'distance_pace', label: 'Distance' },
];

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

  const [createVisible, setCreateVisible] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createCategory, setCreateCategory] = useState<Exercise['category']>('strength');
  const [createLoggingType, setCreateLoggingType] = useState<Exercise['loggingType']>('reps_weight');
  const [createMuscles, setCreateMuscles] = useState<string[]>([]);
  const [createEquipment, setCreateEquipment] = useState<string[]>([]);
  const [createInstructions, setCreateInstructions] = useState('');
  const [creating, setCreating] = useState(false);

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

  const handleCreateExercise = async () => {
    if (!createName.trim()) {
      Alert.alert('Name required', 'Please enter a name for the exercise.');
      return;
    }
    if (createMuscles.length === 0) {
      Alert.alert('Muscles required', 'Select at least one primary muscle group.');
      return;
    }
    setCreating(true);
    try {
      const instructions = createInstructions
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      await catalogRepo.createCustomExercise({
        name: createName.trim(),
        category: createCategory,
        primaryMuscles: createMuscles,
        equipmentRequired: createEquipment,
        loggingType: createLoggingType,
        instructions,
      });
      setCreateVisible(false);
      setCreateName('');
      setCreateCategory('strength');
      setCreateLoggingType('reps_weight');
      setCreateMuscles([]);
      setCreateEquipment([]);
      setCreateInstructions('');
      fetchExercises();
    } catch {
      Alert.alert('Error', 'Failed to create exercise. Please try again.');
    } finally {
      setCreating(false);
    }
  };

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
        <Button testID="dashboard-start-workout" title="Start Workout" onPress={handleStartWorkout} size="lg" />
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

      <View style={styles.catalogHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Exercise Catalog</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setCreateVisible(true)}
          style={[styles.createButton, { backgroundColor: theme.surfaceVariant }]}
        >
          <Ionicons name="add" size={18} color={theme.primary} />
          <Text style={[styles.createButtonText, { color: theme.primary }]}>Custom</Text>
        </TouchableOpacity>
      </View>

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
      {/* Create Custom Exercise Modal */}
      <Modal visible={createVisible} animationType="slide">
        <SafeAreaView style={[createStyles.container, { backgroundColor: theme.background }]}>
          <View style={createStyles.header}>
            <Text style={[createStyles.title, { color: theme.text }]}>Create Exercise</Text>
            <TouchableOpacity onPress={() => setCreateVisible(false)}>
              <Ionicons name="close" size={28} color={theme.text} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={createStyles.form}>

            <Text style={[createStyles.label, { color: theme.text }]}>Name *</Text>
            <TextInput
              value={createName}
              onChangeText={setCreateName}
              placeholder="e.g. Nordic Hamstring Curl"
              placeholderTextColor={theme.textMuted}
              style={[createStyles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
            />

            <Text style={[createStyles.label, { color: theme.text }]}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={createStyles.chipRow}>
              {EXERCISE_CATEGORIES.map((c) => {
                const selected = createCategory === c.value;
                return (
                  <TouchableOpacity
                    key={c.value}
                    onPress={() => setCreateCategory(c.value as Exercise['category'])}
                    style={[createStyles.chip, { backgroundColor: selected ? theme.primary : theme.surfaceVariant }]}
                  >
                    <Text style={[createStyles.chipText, { color: selected ? '#fff' : theme.text }]}>{c.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={[createStyles.label, { color: theme.text }]}>Logging Type *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={createStyles.chipRow}>
              {LOGGING_TYPES.map((lt) => {
                const selected = createLoggingType === lt.value;
                return (
                  <TouchableOpacity
                    key={lt.value}
                    onPress={() => setCreateLoggingType(lt.value as Exercise['loggingType'])}
                    style={[createStyles.chip, { backgroundColor: selected ? theme.primary : theme.surfaceVariant }]}
                  >
                    <Text style={[createStyles.chipText, { color: selected ? '#fff' : theme.text }]}>{lt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={[createStyles.label, { color: theme.text }]}>Primary Muscles *</Text>
            <View style={createStyles.chipWrap}>
              {MUSCLE_GROUPS.map((m) => {
                const selected = createMuscles.includes(m.name);
                return (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() =>
                      setCreateMuscles((prev) =>
                        selected ? prev.filter((x) => x !== m.name) : [...prev, m.name]
                      )
                    }
                    style={[createStyles.chip, { backgroundColor: selected ? theme.accent : theme.surfaceVariant }]}
                  >
                    <Text style={[createStyles.chipText, { color: selected ? '#fff' : theme.text }]}>{m.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[createStyles.label, { color: theme.text }]}>Equipment (optional)</Text>
            <View style={createStyles.chipWrap}>
              {EQUIPMENT_CATEGORIES.flatMap((cat) => cat.items).map((item) => {
                const selected = createEquipment.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    onPress={() =>
                      setCreateEquipment((prev) =>
                        selected ? prev.filter((x) => x !== item) : [...prev, item]
                      )
                    }
                    style={[createStyles.chip, { backgroundColor: selected ? theme.secondary : theme.surfaceVariant }]}
                  >
                    <Text style={[createStyles.chipText, { color: selected ? '#fff' : theme.text }]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[createStyles.label, { color: theme.text }]}>Instructions (optional)</Text>
            <Text style={[createStyles.hint, { color: theme.textMuted }]}>One step per line</Text>
            <TextInput
              value={createInstructions}
              onChangeText={setCreateInstructions}
              multiline
              numberOfLines={4}
              placeholder={"Stand with feet shoulder-width apart\nLower until thighs are parallel to floor\n..."}
              placeholderTextColor={theme.textMuted}
              style={[createStyles.textarea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleCreateExercise}
              disabled={creating}
              style={[createStyles.saveButton, { backgroundColor: creating ? theme.textMuted : theme.primary }]}
            >
              <Text style={createStyles.saveButtonText}>{creating ? 'Creating...' : 'Create Exercise'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  catalogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  createButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
});

const createStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  form: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl * 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  hint: {
    fontSize: FontSize.xs,
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  chipRow: {
    marginBottom: Spacing.xs,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  chipText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  saveButton: {
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
