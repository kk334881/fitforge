import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { formatTime } from '@/hooks/useWorkoutTimer';

interface Props {
  durationSecs: number;
  onComplete: () => void;
  onSkip: () => void;
}

const RADIUS = 80;
const STROKE = 12;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function RestTimer({ durationSecs, onComplete, onSkip }: Props) {
  const theme = useTheme();
  const [remaining, setRemaining] = useState(durationSecs);

  useEffect(() => {
    setRemaining(durationSecs);
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          Vibration.vibrate([0, 500, 200, 500]);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [durationSecs, onComplete]);

  const progress = durationSecs > 0 ? remaining / durationSecs : 0;
  const strokeDashoffset = CIRCUMFERENCE * progress;

  return (
    <View style={styles.container}>
      <View style={styles.svgContainer}>
        <Svg width={220} height={220} viewBox="0 0 220 220">
          <G rotation={-90} originX={110} originY={110}>
            <Circle
              cx={110}
              cy={110}
              r={RADIUS}
              stroke={theme.surfaceVariant}
              strokeWidth={STROKE}
              fill="none"
            />
            <Circle
              cx={110}
              cy={110}
              r={RADIUS}
              stroke={theme.primary}
              strokeWidth={STROKE}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
            />
          </G>
        </Svg>
        <View style={styles.textOverlay}>
          <Text style={[styles.timeText, { color: theme.text }]}>
            {formatTime(remaining)}
          </Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>REST</Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onSkip}
        style={[styles.skipButton, { backgroundColor: theme.surfaceVariant, borderRadius: BorderRadius.lg }]}
      >
        <Text style={[styles.skipText, { color: theme.text }]}>Skip Rest</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  svgContainer: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  textOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.xs,
  },
  skipButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  skipText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
