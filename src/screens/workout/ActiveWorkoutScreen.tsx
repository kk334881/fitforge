import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/app/navigation/types';
import { ScreenWrapper, Button, Input } from '@/components/ui';
import SetLogger, { SetLoggerValue } from '@/components/workout/SetLogger';
import RestTimer from '@/components/workout/RestTimer';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutTimer } from '@/hooks/useWorkoutTimer';
import { useWorkoutStore } from '@/stores';
import { workoutRepo, catalogRepo } from '@/services/db';
import { generateId } from '@/utils/id';
import { Exercise, WorkoutSet, WorkoutSession } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function ActiveWorkoutScreen() {
  const theme = useTheme();
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const timer = useWorkoutTimer();
  useKeepAwake();

  const {
    activeSession,
    activeExercises,
    currentExerciseIndex,
    isPaused,
    startSession,
    addSet,
    addExercise,
    swapExercise,
    nextExercise,
    togglePause,
    updateElapsed,
    finishSession,
    abandonSession,
    reset,
  } = useWorkoutStore();

  const [currentSet, setCurrentSet] = useState<SetLoggerValue>({});
  const [resting, setResting] = useState(false);
  const [restDuration, setRestDuration] = useState(90);
  const [lastSets, setLastSets] = useState<WorkoutSet[]>([]);
  const [loadingLast, setLoadingLast] = useState(false);

  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerExercises, setPickerExercises] = useState<Exercise[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);

  const [swapVisible, setSwapVisible] = useState(false);
  const [swapAlternatives, setSwapAlternatives] = useState<Exercise[]>([]);
  const [swapLoading, setSwapLoading] = useState(false);

  // Initialize session if none exists
  useEffect(() => {
    if (!activeSession && user) {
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
      workoutRepo.createSession(session).catch(console.error);
    }
  }, [activeSession, user, startSession]);

  // Sync timer with store
  useEffect(() => {
    if (!activeSession) return;
    const store = useWorkoutStore.getState();
    if (store.isPaused) {
      timer.pause();
    } else {
      const elapsed = Math.floor((Date.now() - store.sessionStartTime) / 1000);
      timer.setTime(elapsed);
      timer.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSession?.id]);

  useEffect(() => {
    updateElapsed(timer.elapsedSecs);
  }, [timer.elapsedSecs, updateElapsed]);

  // Load previous session sets for current exercise
  const currentExercise = activeExercises[currentExerciseIndex] ?? null;

  useEffect(() => {
    async function loadLast() {
      if (!user || !currentExercise) return;
      setLoadingLast(true);
      try {
        const sets = await workoutRepo.getLastSessionSets(user.id, currentExercise.exercise.id);
        setLastSets(sets);
      } finally {
        setLoadingLast(false);
      }
    }
    loadLast();
  }, [user, currentExercise]);

  const handleTogglePause = () => {
    togglePause();
    if (isPaused) {
      timer.resume();
    } else {
      timer.pause();
    }
  };

  const handleCompleteSet = useCallback(async () => {
    if (!activeSession || !currentExercise || !user) return;

    const setNumber = currentExercise.completedSets.length + 1;
    const set: WorkoutSet = {
      id: generateId(),
      sessionId: activeSession.id,
      exerciseId: currentExercise.exercise.id,
      exerciseName: currentExercise.exercise.name,
      setNumber,
      setType: 'working',
      reps: currentSet.reps,
      weightKg: currentSet.weightKg,
      durationSecs: currentSet.durationSecs,
      distanceM: currentSet.distanceM,
      feeling: currentSet.feeling,
      completedAt: new Date().toISOString(),
    };

    addSet(currentExerciseIndex, set);
    await workoutRepo.addSet(set);

    setCurrentSet({});
    setResting(true);
    setRestDuration(user.restTimerDefault || 90);
  }, [activeSession, currentExercise, user, currentExerciseIndex, currentSet, addSet]);

  const handleSkipExercise = () => {
    setCurrentSet({});
    setResting(false);
    nextExercise();
  };

  const handleAddExercise = (exercise: Exercise) => {
    addExercise({ exercise, plannedSets: 3, completedSets: [] });
    setPickerVisible(false);
    setPickerQuery('');
    setPickerExercises([]);
  };

  const openPicker = async () => {
    setPickerVisible(true);
    setPickerLoading(true);
    try {
      const exs = await catalogRepo.getExercises({ limit: 50 });
      setPickerExercises(exs);
    } finally {
      setPickerLoading(false);
    }
  };

  const searchPicker = useCallback(async () => {
    setPickerLoading(true);
    try {
      const exs = await catalogRepo.getExercises({
        search: pickerQuery.trim() || undefined,
        limit: 50,
      });
      setPickerExercises(exs);
    } finally {
      setPickerLoading(false);
    }
  }, [pickerQuery]);

  useEffect(() => {
    if (!pickerVisible) return;
    const t = setTimeout(searchPicker, 300);
    return () => clearTimeout(t);
  }, [pickerQuery, pickerVisible, searchPicker]);

  const handleOpenSwap = async () => {
    if (!currentExercise) return;
    setSwapVisible(true);
    setSwapLoading(true);
    try {
      const alts = await catalogRepo.getAlternatives(currentExercise.exercise);
      setSwapAlternatives(alts);
    } finally {
      setSwapLoading(false);
    }
  };

  const handleSwapExercise = (exercise: Exercise) => {
    swapExercise(currentExerciseIndex, exercise);
    setSwapVisible(false);
    setSwapAlternatives([]);
    setCurrentSet({});
  };

  const handleAbandon = () => {
    Alert.alert(
      'Abandon Workout?',
      'Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Abandon',
          style: 'destructive',
          onPress: async () => {
            if (!activeSession) return;
            await workoutRepo.updateSession(activeSession.id, {
              status: 'abandoned',
              endedAt: new Date().toISOString(),
              durationSecs: timer.elapsedSecs,
            });
            abandonSession();
            reset();
            timer.reset();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleFinishWorkout = () => {
    if (!activeSession) return;
    timer.pause();
    updateElapsed(timer.elapsedSecs);
    finishSession({ durationSecs: timer.elapsedSecs });
    navigation.replace('WorkoutSummary', { sessionId: activeSession.id });
  };

  const formatLastReference = () => {
    if (lastSets.length === 0) return null;
    const last = lastSets[lastSets.length - 1];
    let text = `${lastSets.length}x`;
    if (last.reps) text += `${last.reps}`;
    if (last.weightKg) text += ` @ ${last.weightKg}kg`;
    return `Last time: ${text}`;
  };

  if (!activeSession) {
    return (
      <ScreenWrapper>
        <ActivityIndicator color={theme.primary} />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity testID="abandon-workout-button" onPress={handleAbandon} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.headerAction, { color: theme.danger }]}>Abandon</Text>
        </TouchableOpacity>
        <View style={styles.timerBox}>
          <Ionicons
            name={isPaused ? 'pause-circle' : 'time'}
            size={16}
            color={theme.textSecondary}
          />
          <Text style={[styles.timerText, { color: theme.text }]}>{timer.formattedTime}</Text>
        </View>
        <TouchableOpacity testID="finish-workout-button" onPress={handleFinishWorkout} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.headerAction, { color: theme.primary }]}>Finish</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sessionName, { color: theme.textMuted }]} numberOfLines={1}>
        {activeSession.name}
      </Text>

      {/* Pause / Camera */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleTogglePause}
          style={[styles.iconButton, { backgroundColor: theme.surfaceVariant }]}
        >
          <Ionicons name={isPaused ? 'play' : 'pause'} size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.iconButton, { backgroundColor: theme.surfaceVariant, opacity: 0.5 }]}
          disabled
        >
          <Ionicons name="camera" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Current Exercise */}
      {currentExercise ? (
        <View style={styles.exerciseSection}>
          <Text style={[styles.exerciseName, { color: theme.text }]}>
            {currentExercise.exercise.name}
          </Text>

          {loadingLast ? (
            <ActivityIndicator size="small" color={theme.primary} style={styles.referenceLoader} />
          ) : (
            <Text style={[styles.referenceText, { color: theme.textSecondary }]}>
              {formatLastReference() ?? 'No previous data'}
            </Text>
          )}

          {resting ? (
            <RestTimer
              durationSecs={restDuration}
              onComplete={() => setResting(false)}
              onSkip={() => setResting(false)}
            />
          ) : (
            <>
              <SetLogger
                exercise={currentExercise.exercise}
                setNumber={currentExercise.completedSets.length + 1}
                value={currentSet}
                onChange={setCurrentSet}
              />
              <Button testID="complete-set-button" title="Complete Set" onPress={handleCompleteSet} size="lg" />
            </>
          )}

          <View style={styles.exerciseActions}>
            <TouchableOpacity onPress={handleSkipExercise} style={styles.exerciseActionBtn}>
              <Text style={[styles.exerciseActionText, { color: theme.textSecondary }]}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleOpenSwap} style={styles.exerciseActionBtn}>
              <Text style={[styles.exerciseActionText, { color: theme.primary }]}>Swap</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No exercises added yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Tap below to add your first exercise
          </Text>
        </View>
      )}

      {/* Exercise Queue */}
      <View style={styles.queueSection}>
        <Text style={[styles.queueTitle, { color: theme.textSecondary }]}>Up Next</Text>
        <FlatList
          data={activeExercises}
          keyExtractor={(_, i) => String(i)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.queueList}
          renderItem={({ item, index }) => {
            const isCurrent = index === currentExerciseIndex;
            return (
              <View
                style={[
                  styles.queueItem,
                  {
                    backgroundColor: isCurrent ? theme.primary : theme.surface,
                    borderRadius: BorderRadius.md,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.queueItemText,
                    { color: isCurrent ? '#fff' : theme.text },
                  ]}
                  numberOfLines={1}
                >
                  {index + 1}. {item.exercise.name}
                </Text>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={[styles.emptyQueue, { color: theme.textMuted }]}>Queue is empty</Text>
          }
        />
      </View>

      {/* Add Exercise Button */}
      <Button
        testID="add-exercise-button"
        title="Add Exercise"
        variant="outline"
        onPress={openPicker}
        style={{ marginTop: Spacing.md }}
      />

      {/* Swap Exercise Modal */}
      <Modal visible={swapVisible} animationType="slide">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Swap Exercise</Text>
            <TouchableOpacity onPress={() => setSwapVisible(false)}>
              <Ionicons name="close" size={28} color={theme.text} />
            </TouchableOpacity>
          </View>
          {currentExercise && (
            <Text style={[styles.swapSubtitle, { color: theme.textSecondary }]}>
              Alternatives for: {currentExercise.exercise.name}
            </Text>
          )}
          {swapLoading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={swapAlternatives}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleSwapExercise(item)}
                  style={[styles.pickerItem, { borderBottomColor: theme.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.pickerItemText, { color: theme.text }]}>{item.name}</Text>
                    <Text style={[styles.swapMuscles, { color: theme.textMuted }]} numberOfLines={1}>
                      {item.primaryMuscles.join(', ')}
                    </Text>
                  </View>
                  <Ionicons name="swap-horizontal" size={18} color={theme.primary} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No alternatives found.
                </Text>
              }
            />
          )}
        </SafeAreaView>
      </Modal>

      {/* Exercise Picker Modal */}
      <Modal visible={pickerVisible} animationType="slide">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Exercise</Text>
            <TouchableOpacity onPress={() => setPickerVisible(false)}>
              <Ionicons name="close" size={28} color={theme.text} />
            </TouchableOpacity>
          </View>
          <Input
            placeholder="Search exercises..."
            value={pickerQuery}
            onChangeText={setPickerQuery}
          />
          {pickerLoading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={pickerExercises}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleAddExercise(item)}
                  style={[styles.pickerItem, { borderBottomColor: theme.border }]}
                >
                  <Text style={[styles.pickerItemText, { color: theme.text }]}>{item.name}</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No exercises found.
                </Text>
              }
            />
          )}
        </SafeAreaView>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerAction: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  timerText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  sessionName: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseSection: {
    marginBottom: Spacing.lg,
  },
  exerciseName: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  referenceLoader: {
    marginBottom: Spacing.sm,
  },
  referenceText: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  exerciseActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
    marginTop: Spacing.md,
  },
  exerciseActionBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  exerciseActionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  swapSubtitle: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
  },
  swapMuscles: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  queueSection: {
    marginTop: 'auto',
    marginBottom: Spacing.md,
  },
  queueTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  queueList: {
    paddingBottom: Spacing.sm,
  },
  queueItem: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    minWidth: 120,
  },
  queueItemText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  emptyQueue: {
    fontSize: FontSize.sm,
    paddingVertical: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
  },
  modalContainer: {
    flex: 1,
    padding: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  loader: {
    marginVertical: Spacing.lg,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  pickerItemText: {
    fontSize: FontSize.md,
  },
  emptyText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
