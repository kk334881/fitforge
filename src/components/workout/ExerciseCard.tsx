import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { Exercise } from '@/types';
import { useCatalogStore } from '@/stores';
import Badge from '@/components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  exercise: Exercise;
  onPress: () => void;
  showFavorite?: boolean;
}

const DIFFICULTY_LABELS = ['Beginner', 'Easy', 'Intermediate', 'Hard', 'Advanced'];

export default function ExerciseCard({ exercise, onPress, showFavorite = true }: Props) {
  const theme = useTheme();
  const { favorites, toggleFavorite } = useCatalogStore();
  const isFavorite = favorites.has(exercise.id);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderRadius: BorderRadius.lg,
          shadowColor: theme.text,
        },
      ]}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.name,
            { color: theme.text, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
          ]}
          numberOfLines={1}
        >
          {exercise.name}
        </Text>
        {showFavorite && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(exercise.id);
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? theme.danger : theme.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tags}>
        <Badge
          text={exercise.category.charAt(0).toUpperCase() + exercise.category.slice(1)}
          color={theme.primary}
        />
        <Badge
          text={DIFFICULTY_LABELS[exercise.difficulty - 1] || 'Intermediate'}
          color={theme.accent}
        />
      </View>

      <Text style={[styles.muscles, { color: theme.textSecondary, fontSize: FontSize.sm }]}>
        {exercise.primaryMuscles.join(', ')}
      </Text>

      {exercise.equipmentRequired.length > 0 && (
        <Text style={[styles.equipment, { color: theme.textMuted, fontSize: FontSize.xs }]}>
          {exercise.equipmentRequired.join(', ')}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  name: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  tags: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  muscles: {
    marginBottom: Spacing.xs,
  },
  equipment: {
    marginTop: Spacing.xs,
  },
});
