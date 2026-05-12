import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { Exercise, WorkoutSet } from '@/types';
import { FEELING_RATINGS } from '@/constants/exerciseCategories';
import { formatTime } from '@/hooks/useWorkoutTimer';

export interface SetLoggerValue {
  reps?: number;
  weightKg?: number;
  durationSecs?: number;
  distanceM?: number;
  feeling?: WorkoutSet['feeling'];
}

interface Props {
  exercise: Exercise;
  setNumber: number;
  value: SetLoggerValue;
  onChange: (value: SetLoggerValue) => void;
}

function CounterRow({
  label,
  value,
  onChange,
  step,
  min,
  display,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min: number;
  display?: (v: number) => string;
}) {
  const theme = useTheme();

  return (
    <View style={styles.counterRow}>
      <Text style={[styles.counterLabel, { color: theme.textSecondary }]}>{label}</Text>
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.counterButton, { backgroundColor: theme.surfaceVariant }]}
        onPress={() => onChange(Math.max(min, value - step))}
      >
        <Text style={[styles.counterButtonText, { color: theme.text }]}>-</Text>
      </TouchableOpacity>
      <View style={styles.valueBox}>
        <Text style={[styles.counterValue, { color: theme.text }]}>
          {display ? display(value) : value}
        </Text>
      </View>
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.counterButton, { backgroundColor: theme.surfaceVariant }]}
        onPress={() => onChange(value + step)}
      >
        <Text style={[styles.counterButtonText, { color: theme.text }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function SetLogger({ exercise, setNumber, value, onChange }: Props) {
  const theme = useTheme();

  const update = (patch: Partial<SetLoggerValue>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.setNumber, { color: theme.textSecondary }]}>
        Set {setNumber}
      </Text>

      {exercise.loggingType === 'reps_weight' && (
        <>
          <CounterRow
            label="Reps"
            value={value.reps ?? 0}
            onChange={(v) => update({ reps: v })}
            step={1}
            min={0}
          />
          <CounterRow
            label="Weight (kg)"
            value={value.weightKg ?? 0}
            onChange={(v) => update({ weightKg: v })}
            step={2.5}
            min={0}
          />
        </>
      )}

      {exercise.loggingType === 'reps_only' && (
        <CounterRow
          label="Reps"
          value={value.reps ?? 0}
          onChange={(v) => update({ reps: v })}
          step={1}
          min={0}
        />
      )}

      {exercise.loggingType === 'duration' && (
        <CounterRow
          label="Duration"
          value={value.durationSecs ?? 0}
          onChange={(v) => update({ durationSecs: v })}
          step={5}
          min={0}
          display={(v) => formatTime(v)}
        />
      )}

      {exercise.loggingType === 'distance_pace' && (
        <>
          <CounterRow
            label="Distance (km)"
            value={value.distanceM ?? 0}
            onChange={(v) => update({ distanceM: v })}
            step={100}
            min={0}
            display={(v) => `${(v / 1000).toFixed(1)}`}
          />
          <CounterRow
            label="Duration"
            value={value.durationSecs ?? 0}
            onChange={(v) => update({ durationSecs: v })}
            step={5}
            min={0}
            display={(v) => formatTime(v)}
          />
        </>
      )}

      <View style={styles.feelingContainer}>
        <Text style={[styles.feelingLabel, { color: theme.textSecondary }]}>Feeling</Text>
        <View style={styles.feelingRow}>
          {FEELING_RATINGS.map((r) => {
            const selected = value.feeling === r.value;
            return (
              <TouchableOpacity
                key={r.value}
                activeOpacity={0.7}
                onPress={() => update({ feeling: r.value as SetLoggerValue['feeling'] })}
                style={[
                  styles.feelingButton,
                  {
                    backgroundColor: selected ? r.color : theme.surfaceVariant,
                    borderColor: r.color,
                    borderWidth: selected ? 0 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.feelingText,
                    { color: selected ? '#fff' : theme.text },
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  setNumber: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  counterLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    width: 100,
  },
  counterButton: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterButtonText: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  valueBox: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  feelingContainer: {
    marginTop: Spacing.sm,
  },
  feelingLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  feelingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  feelingButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginHorizontal: Spacing.xs,
  },
  feelingText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
});
