import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { ScreenWrapper, Button, Card, Badge } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { usePlanStore, useAuthStore } from '@/stores';
import { catalogRepo, planRepo } from '@/services/db';
import { Plan, EnrolledPlan } from '@/types';
import { RootStackParamList } from '@/app/navigation/types';

type PlanDetailRouteProp = RouteProp<RootStackParamList, 'PlanDetail'>;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function PlanDetailScreen() {
  const theme = useTheme();
  const route = useRoute<PlanDetailRouteProp>();
  const { planId } = route.params;
  const user = useAuthStore((state) => state.user);
  const enrolledPlans = usePlanStore((state) => state.enrolledPlans);
  const availablePlans = usePlanStore((state) => state.availablePlans);
  const setAvailablePlans = usePlanStore((state) => state.setAvailablePlans);
  const enrollPlan = usePlanStore((state) => state.enrollPlan);

  const [plan, setPlan] = useState<Plan | null>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([1]));
  const [loading, setLoading] = useState(false);

  const enrolled = useMemo(
    () => enrolledPlans.find((ep) => ep.planId === planId),
    [enrolledPlans, planId]
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        let p: Plan | null | undefined = availablePlans.find((ap) => ap.id === planId);
        if (!p) {
          const catalog = await catalogRepo.getPlans();
          setAvailablePlans(catalog);
          p = catalog.find((ap) => ap.id === planId);
        }
        setPlan(p || null);
      } catch (e) {
        console.error('Failed to load plan detail', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [planId, availablePlans, setAvailablePlans]);

  const toggleWeek = (weekNum: number) => {
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekNum)) {
        next.delete(weekNum);
      } else {
        next.add(weekNum);
      }
      return next;
    });
  };

  const handleEnroll = async () => {
    if (!plan || !user) {
      Alert.alert('Error', 'Unable to enroll. Make sure you are signed in.');
      return;
    }
    const enrolledPlan: EnrolledPlan = {
      id: generateId(),
      userId: user.id,
      planId: plan.id,
      planName: plan.name,
      planType: plan.type,
      startedAt: new Date().toISOString(),
      targetEndAt: new Date(Date.now() + plan.durationWeeks * 7 * 24 * 60 * 60 * 1000).toISOString(),
      currentWeek: 1,
      currentDay: 1,
      status: 'active',
      progress: 0,
    };
    try {
      await planRepo.enroll(enrolledPlan);
      enrollPlan(enrolledPlan);
      Alert.alert('Enrolled!', `You are now enrolled in ${plan.name}.`);
    } catch (e) {
      console.error('Enroll failed', e);
      Alert.alert('Error', 'Failed to enroll in plan.');
    }
  };

  if (loading || !plan) {
    return (
      <ScreenWrapper>
        <Text style={[styles.loadingText, { color: theme.textMuted }]}>
          {loading ? 'Loading plan...' : 'Plan not found.'}
        </Text>
      </ScreenWrapper>
    );
  }

  const progress = enrolled
    ? Math.min(
        1,
        Math.max(
          0,
          ((enrolled.currentWeek - 1) * plan.daysPerWeek + (enrolled.currentDay - 1)) /
            (plan.durationWeeks * plan.daysPerWeek)
        )
      )
    : 0;

  return (
    <ScreenWrapper>
      {/* Plan Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{plan.name}</Text>
        {plan.description && (
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {plan.description}
          </Text>
        )}
        <View style={styles.badgeRow}>
          <Badge text={plan.level} color={theme.primary} />
          <Badge text={`${plan.durationWeeks} weeks`} color={theme.secondary} />
          <Badge text={`${plan.daysPerWeek} days/wk`} color={theme.accent} />
        </View>
      </View>

      {/* Goals */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Goals</Text>
        <View style={styles.goalList}>
          {plan.goals.map((goal) => (
            <Text key={goal} style={[styles.goalItem, { color: theme.textSecondary }]}>
              • {goal.replace(/_/g, ' ')}
            </Text>
          ))}
        </View>
      </Card>

      {/* Equipment */}
      {plan.equipmentRequired.length > 0 && (
        <Card>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Equipment Required</Text>
          <View style={styles.equipmentList}>
            {plan.equipmentRequired.map((eq) => (
              <View
                key={eq}
                style={[
                  styles.equipmentChip,
                  { backgroundColor: theme.surfaceVariant },
                ]}
              >
                <Text style={[styles.equipmentText, { color: theme.textSecondary }]}>
                  {eq}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {/* Progress */}
      {enrolled && (
        <Card>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Current Progress</Text>
          <View style={styles.progressRow}>
            <View style={[styles.progressBar, { backgroundColor: theme.surfaceVariant }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${Math.round(progress * 100)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: theme.textMuted }]}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
          <Text style={[styles.progressMeta, { color: theme.textSecondary }]}>
            Week {enrolled.currentWeek} · Day {enrolled.currentDay}
          </Text>
        </Card>
      )}

      {/* Week-by-week */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>WEEK BREAKDOWN</Text>
      {plan.weeks.map((week) => {
        const isExpanded = expandedWeeks.has(week.weekNum);
        return (
          <Card key={week.weekNum}>
            <TouchableOpacity onPress={() => toggleWeek(week.weekNum)} activeOpacity={0.8}>
              <View style={styles.weekHeader}>
                <Text style={[styles.weekTitle, { color: theme.text }]}>
                  Week {week.weekNum}
                </Text>
                <Text style={[styles.chevron, { color: theme.textMuted }]}>
                  {isExpanded ? '▼' : '▶'}
                </Text>
              </View>
            </TouchableOpacity>
            {isExpanded && (
              <View style={styles.daysContainer}>
                {week.days.map((day) => (
                  <View
                    key={day.id}
                    style={[
                      styles.dayCard,
                      { borderBottomColor: theme.border },
                    ]}
                  >
                    <View style={styles.dayHeader}>
                      <Text style={[styles.dayName, { color: theme.text }]}>
                        Day {day.dayNum}: {day.name}
                      </Text>
                      {day.isRest ? (
                        <Badge text="REST" color={theme.textMuted} />
                      ) : (
                        <Badge text={day.focus || 'Workout'} color={theme.secondary} />
                      )}
                    </View>
                    {day.exercises.length > 0 && !day.isRest && (
                      <View style={styles.exerciseList}>
                        {day.exercises.map((ex) => (
                          <Text
                            key={ex.id}
                            style={[styles.exerciseItem, { color: theme.textSecondary }]}
                          >
                            {ex.orderNum}. {ex.exerciseId}
                            {ex.sets ? ` · ${ex.sets} sets` : ''}
                            {ex.reps ? ` · ${ex.reps}` : ''}
                          </Text>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </Card>
        );
      })}

      {/* Action Button */}
      <View style={styles.actionArea}>
        {enrolled ? (
          <Button
            title="Continue"
            variant="primary"
            onPress={() =>
              Alert.alert('Start Workout', 'Navigate to active workout coming soon!')
            }
          />
        ) : (
          <Button title="Enroll" variant="primary" onPress={handleEnroll} />
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSize.md,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  goalList: {
    gap: Spacing.xs,
  },
  goalItem: {
    fontSize: FontSize.md,
    textTransform: 'capitalize',
  },
  equipmentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  equipmentChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  equipmentText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 8,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginRight: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    minWidth: 36,
  },
  progressMeta: {
    fontSize: FontSize.sm,
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  chevron: {
    fontSize: FontSize.md,
  },
  daysContainer: {
    marginTop: Spacing.md,
  },
  dayCard: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  dayName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  exerciseList: {
    marginTop: Spacing.xs,
    paddingLeft: Spacing.sm,
  },
  exerciseItem: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.xs,
  },
  actionArea: {
    marginVertical: Spacing.lg,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: Spacing.xl,
    fontSize: FontSize.md,
  },
});
