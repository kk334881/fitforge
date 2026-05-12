import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenWrapper, Button, Card, Badge } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { usePlanStore, useAuthStore } from '@/stores';
import { planRepo, catalogRepo } from '@/services/db';
import { EnrolledPlan, Plan } from '@/types';
import { RootStackParamList } from '@/app/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FILTERS = ['Beginner', 'Intermediate', 'Advanced', 'Weight Loss', 'Strength'];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function PlansScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore((state) => state.user);
  const enrolledPlans = usePlanStore((state) => state.enrolledPlans);
  const availablePlans = usePlanStore((state) => state.availablePlans);
  const setEnrolledPlans = usePlanStore((state) => state.setEnrolledPlans);
  const setAvailablePlans = usePlanStore((state) => state.setAvailablePlans);
  const enrollPlan = usePlanStore((state) => state.enrollPlan);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const [enrolled, catalog] = await Promise.all([
          planRepo.getEnrolled(user.id),
          catalogRepo.getPlans(),
        ]);
        setEnrolledPlans(enrolled);
        setAvailablePlans(catalog);
      } catch (e) {
        console.error('Failed to load plans', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, setEnrolledPlans, setAvailablePlans]);

  const filteredPlans = useMemo(() => {
    if (!activeFilter) return availablePlans;
    return availablePlans.filter((p) => {
      if (activeFilter === 'Beginner') return p.level === 'beginner';
      if (activeFilter === 'Intermediate') return p.level === 'intermediate';
      if (activeFilter === 'Advanced') return p.level === 'advanced';
      if (activeFilter === 'Weight Loss') return p.goals.includes('weight_loss');
      if (activeFilter === 'Strength') return p.goals.includes('muscle_gain');
      return true;
    });
  }, [availablePlans, activeFilter]);

  const handleEnroll = useCallback(
    async (plan: Plan) => {
      if (!user) {
        Alert.alert('Sign in required', 'Please sign in to enroll in a plan.');
        return;
      }
      const enrolled: EnrolledPlan = {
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
        await planRepo.enroll(enrolled);
        enrollPlan(enrolled);
        Alert.alert('Enrolled!', `You are now enrolled in ${plan.name}.`);
      } catch (e) {
        console.error('Enroll failed', e);
        Alert.alert('Error', 'Failed to enroll in plan.');
      }
    },
    [user, enrollPlan]
  );

  const getPlanProgress = (ep: EnrolledPlan): number => {
    const plan = availablePlans.find((p) => p.id === ep.planId);
    if (!plan) return 0;
    const totalDays = plan.durationWeeks * plan.daysPerWeek;
    const completedDays = (ep.currentWeek - 1) * plan.daysPerWeek + (ep.currentDay - 1);
    return Math.min(1, Math.max(0, completedDays / totalDays));
  };

  const getPlanTotalDays = (ep: EnrolledPlan): number => {
    const plan = availablePlans.find((p) => p.id === ep.planId);
    return plan ? plan.durationWeeks * plan.daysPerWeek : 0;
  };

  const getPlanDaysPerWeek = (ep: EnrolledPlan): number => {
    const plan = availablePlans.find((p) => p.id === ep.planId);
    return plan ? plan.daysPerWeek : 0;
  };

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>My Plans</Text>
        <TouchableOpacity
          onPress={() => Alert.alert('New Plan', 'Create a custom plan coming soon!')}
          style={[styles.newButton, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.newButtonText, { color: '#fff' }]}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Active Plans */}
      {enrolledPlans.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ACTIVE</Text>
          {enrolledPlans
            .filter((ep) => ep.status === 'active')
            .map((ep) => {
              const progress = getPlanProgress(ep);
              const totalDays = getPlanTotalDays(ep);
              const daysPerWeek = getPlanDaysPerWeek(ep);
              return (
                <TouchableOpacity
                  key={ep.id}
                  onPress={() => navigation.navigate('PlanDetail', { planId: ep.planId })}
                  activeOpacity={0.8}
                >
                  <Card>
                    <View style={styles.planRow}>
                      <View style={styles.planInfo}>
                        <Text style={[styles.planName, { color: theme.text }]}>{ep.planName}</Text>
                        <Text style={[styles.planMeta, { color: theme.textSecondary }]}>
                          Week {ep.currentWeek} · Day {ep.currentDay}
                          {totalDays > 0 && ` / ${totalDays} days`}
                          {daysPerWeek > 0 && ` · ${daysPerWeek}x/wk`}
                        </Text>
                        <View style={styles.progressContainer}>
                          <View
                            style={[
                              styles.progressBar,
                              { backgroundColor: theme.surfaceVariant },
                            ]}
                          >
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
                      </View>
                      <Badge
                        text={ep.status.toUpperCase()}
                        color={ep.status === 'active' ? theme.success : theme.warning}
                      />
                    </View>
                    <View style={{ marginTop: Spacing.sm }}>
                      <Button
                        title={progress > 0 ? 'Continue' : 'Start'}
                        variant="primary"
                        size="sm"
                        onPress={() =>
                          navigation.navigate('PlanDetail', { planId: ep.planId })
                        }
                      />
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })}
        </View>
      )}

      {/* Discover Plans */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>DISCOVER PLANS</Text>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter((prev) => (prev === f ? null : f))}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    activeFilter === f ? theme.primary : theme.surfaceVariant,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: activeFilter === f ? '#fff' : theme.textSecondary },
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading && (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>Loading plans...</Text>
        )}

        {filteredPlans.map((plan) => (
          <Card key={plan.id}>
            <View style={styles.discoverRow}>
              <View style={[styles.thumbnail, { backgroundColor: theme.surfaceVariant }]}>
                <Text style={{ color: theme.textMuted, fontSize: FontSize.xl }}>📝</Text>
              </View>
              <View style={styles.discoverInfo}>
                <Text style={[styles.planName, { color: theme.text }]}>{plan.name}</Text>
                <Text style={[styles.planMeta, { color: theme.textSecondary }]}>
                  {plan.durationWeeks} weeks · {plan.level}
                </Text>
                <View style={styles.tagRow}>
                  {plan.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} text={tag} color={theme.accent} style={styles.tagBadge} />
                  ))}
                </View>
              </View>
            </View>
            <View style={styles.enrollRow}>
              <Button
                title="Enroll"
                variant="primary"
                size="sm"
                onPress={() => handleEnroll(plan)}
              />
              <Button
                title="Details"
                variant="outline"
                size="sm"
                onPress={() => navigation.navigate('PlanDetail', { planId: plan.id })}
              />
            </View>
          </Card>
        ))}

        {filteredPlans.length === 0 && !loading && (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No plans match the selected filter.
          </Text>
        )}
      </View>

      {/* AI Button */}
      <Button
        title="Generate Plan with AI"
        variant="ghost"
        onPress={() => Alert.alert('Coming in Phase 2', 'AI plan generation is on the roadmap!')}
        style={{ marginBottom: Spacing.xl }}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
  },
  newButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  newButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  planName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  planMeta: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginRight: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    minWidth: 30,
  },
  filterContainer: {
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  discoverRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  discoverInfo: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.xs,
  },
  tagBadge: {
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  enrollRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: Spacing.lg,
    fontSize: FontSize.md,
  },
});
