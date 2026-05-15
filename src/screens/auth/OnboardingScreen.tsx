import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  LayoutChangeEvent,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { ScreenWrapper, Button, Input } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { useAuth } from '@/hooks';
import {
  FITNESS_GOALS,
  EXPERIENCE_LEVELS,
  GENDERS,
  UNIT_SYSTEMS,
  EQUIPMENT_CATEGORIES,
} from '@/constants/exerciseCategories';
import { Gender, ExperienceLevel, UnitSystem, FitnessGoal, UserProfile } from '@/types';

interface OnboardingForm {
  name: string;
  dateOfBirth: string;
  gender: Gender | '';
  heightCm: number | null;
  weightKg: number | null;
  units: UnitSystem;
  fitnessGoals: FitnessGoal[];
  equipmentIds: string[];
  experienceLevel: ExperienceLevel | '';
  injuryNotes: string;
}

function formatHeight(cm: number | null, units: UnitSystem): string {
  if (cm == null) return '';
  if (units === 'metric') return String(Math.round(cm));
  return (cm / 2.54).toFixed(1);
}

function formatWeight(kg: number | null, units: UnitSystem): string {
  if (kg == null) return '';
  if (units === 'metric') return kg.toFixed(1);
  return (kg * 2.20462).toFixed(1);
}

function parseHeight(value: string, units: UnitSystem): number | null {
  const num = parseFloat(value);
  if (Number.isNaN(num)) return null;
  if (units === 'metric') return num;
  return num * 2.54;
}

function parseWeight(value: string, units: UnitSystem): number | null {
  const num = parseFloat(value);
  if (Number.isNaN(num)) return null;
  if (units === 'metric') return num;
  return num / 2.20462;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export default function OnboardingScreen() {
  const theme = useTheme();
  const { user, completeOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const [pageWidth, setPageWidth] = useState(0);

  const { watch, setValue, getValues } = useForm<OnboardingForm>({
    defaultValues: {
      name: user?.name || '',
      dateOfBirth: user?.dateOfBirth || '',
      gender: user?.gender || '',
      heightCm: user?.heightCm ?? null,
      weightKg: user?.weightKg ?? null,
      units: user?.units || 'metric',
      fitnessGoals: user?.fitnessGoals || [],
      equipmentIds: user?.equipmentIds || [],
      experienceLevel: user?.experienceLevel || '',
      injuryNotes: user?.injuryNotes || '',
    },
  });

  const units = watch('units');
  const goals = watch('fitnessGoals');
  const equipmentIds = watch('equipmentIds');
  const experienceLevel = watch('experienceLevel');
  const gender = watch('gender');

  const [heightInput, setHeightInput] = useState('');
  const [weightInput, setWeightInput] = useState('');

  useEffect(() => {
    const cm = getValues('heightCm');
    const kg = getValues('weightKg');
    setHeightInput(formatHeight(cm, units));
    setWeightInput(formatWeight(kg, units));
  }, [units, getValues]);

  const handleHeightChange = (text: string) => {
    setHeightInput(text);
    const val = parseHeight(text, units);
    setValue('heightCm', val);
  };

  const handleWeightChange = (text: string) => {
    setWeightInput(text);
    const val = parseWeight(text, units);
    setValue('weightKg', val);
  };

  const toggleUnit = (newUnit: UnitSystem) => {
    if (newUnit === units) return;
    setValue('units', newUnit);
  };

  const toggleGoal = (goal: FitnessGoal) => {
    const current = getValues('fitnessGoals');
    if (current.includes(goal)) {
      setValue(
        'fitnessGoals',
        current.filter((g) => g !== goal)
      );
    } else if (current.length < 3) {
      setValue('fitnessGoals', [...current, goal]);
    }
  };

  const toggleEquipment = (item: string) => {
    const id = slugify(item);
    const current = getValues('equipmentIds');
    if (current.includes(id)) {
      setValue(
        'equipmentIds',
        current.filter((e) => e !== id)
      );
    } else {
      setValue('equipmentIds', [...current, id]);
    }
  };

  const validateStep = (s: number): boolean => {
    const vals = getValues();
    setError('');
    switch (s) {
      case 0:
        if (!vals.name.trim()) {
          setError('Please enter your name.');
          return false;
        }
        if (!vals.dateOfBirth.trim()) {
          setError('Please enter your date of birth.');
          return false;
        }
        if (!vals.gender) {
          setError('Please select a gender.');
          return false;
        }
        return true;
      case 1:
        if (vals.heightCm == null) {
          setError('Please enter your height.');
          return false;
        }
        if (vals.weightKg == null) {
          setError('Please enter your weight.');
          return false;
        }
        return true;
      case 2:
        if (vals.fitnessGoals.length === 0) {
          setError('Please select at least one goal.');
          return false;
        }
        if (vals.fitnessGoals.length > 3) {
          setError('Please select up to 3 goals.');
          return false;
        }
        return true;
      case 3:
        return true;
      case 4:
        if (!vals.experienceLevel) {
          setError('Please select an experience level.');
          return false;
        }
        return true;
      default:
        return false;
    }
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    const next = step + 1;
    setStep(next);
    scrollRef.current?.scrollTo({ x: next * pageWidth, animated: true });
  };

  const goBack = () => {
    setError('');
    const prev = step - 1;
    setStep(prev);
    scrollRef.current?.scrollTo({ x: prev * pageWidth, animated: true });
  };

  const handleComplete = async () => {
    if (!validateStep(step)) return;
    const vals = getValues();
    const profileData: Partial<UserProfile> = {
      name: vals.name,
      units: vals.units,
      fitnessGoals: vals.fitnessGoals,
      equipmentIds: vals.equipmentIds,
    };
    if (vals.dateOfBirth) profileData.dateOfBirth = vals.dateOfBirth;
    if (vals.gender) profileData.gender = vals.gender;
    if (vals.heightCm != null) profileData.heightCm = vals.heightCm;
    if (vals.weightKg != null) profileData.weightKg = vals.weightKg;
    if (vals.experienceLevel) profileData.experienceLevel = vals.experienceLevel;
    if (vals.injuryNotes) profileData.injuryNotes = vals.injuryNotes;

    await completeOnboarding(profileData);
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    setPageWidth(event.nativeEvent.layout.width);
  };

  const chipStyle = (selected: boolean) => ({
    backgroundColor: selected ? theme.primary : theme.surfaceVariant,
  });

  const chipTextStyle = (selected: boolean) => ({
    color: selected ? '#fff' : theme.text,
  });

  return (
    <ScreenWrapper scrollable={false}>
      <View style={{ flex: 1 }} onLayout={handleLayout}>
        {/* Progress dots */}
        <View style={styles.dotsContainer}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === step ? theme.primary : theme.border,
                  width: i === step ? 12 : 8,
                  height: i === step ? 12 : 8,
                },
              ]}
            />
          ))}
        </View>

        {error ? (
          <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
        ) : null}

        {/* Horizontal ScrollView */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={{ width: pageWidth * 5 }}
        >
          {/* Step 1: Profile */}
          <View style={[styles.page, { width: pageWidth }]}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Profile</Text>
            <Input
              testID="onboarding-name-input"
              label="Name"
              value={watch('name')}
              onChangeText={(text) => setValue('name', text)}
              placeholder="Your name"
            />
            <Input
              testID="onboarding-dob-input"
              label="Date of Birth"
              value={watch('dateOfBirth')}
              onChangeText={(text) => setValue('dateOfBirth', text)}
              placeholder="YYYY-MM-DD"
            />
            <Text style={[styles.label, { color: theme.textSecondary }]}>Gender</Text>
            <View style={styles.chipRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  testID={`gender-chip-${g.value}`}
                  key={g.value}
                  onPress={() => setValue('gender', g.value)}
                  style={[
                    styles.chip,
                    chipStyle(gender === g.value),
                    { borderWidth: 1, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.chipText, chipTextStyle(gender === g.value)]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Step 2: Metrics */}
          <View style={[styles.page, { width: pageWidth }]}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Metrics</Text>
            <View style={styles.unitRow}>
              {UNIT_SYSTEMS.map((u) => (
                <TouchableOpacity
                  key={u.value}
                  onPress={() => toggleUnit(u.value)}
                  style={[
                    styles.unitButton,
                    chipStyle(units === u.value),
                    { borderWidth: 1, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.chipText, chipTextStyle(units === u.value)]}>
                    {u.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input
              testID="onboarding-height-input"
              label={`Height (${units === 'metric' ? 'cm' : 'inches'})`}
              value={heightInput}
              onChangeText={handleHeightChange}
              keyboardType="numeric"
              placeholder={units === 'metric' ? '175' : '69'}
            />
            <Input
              testID="onboarding-weight-input"
              label={`Weight (${units === 'metric' ? 'kg' : 'lbs'})`}
              value={weightInput}
              onChangeText={handleWeightChange}
              keyboardType="numeric"
              placeholder={units === 'metric' ? '70' : '154'}
            />
          </View>

          {/* Step 3: Goals */}
          <View style={[styles.page, { width: pageWidth }]}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Goals</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Select up to 3
            </Text>
            <View style={styles.chipWrap}>
              {FITNESS_GOALS.map((g) => {
                const selected = goals.includes(g.value);
                return (
                  <TouchableOpacity
                    testID={`goal-chip-${g.value}`}
                    key={g.value}
                    onPress={() => toggleGoal(g.value)}
                    style={[
                      styles.chip,
                      chipStyle(selected),
                      {
                        borderWidth: 1,
                        borderColor: theme.border,
                        opacity: goals.length >= 3 && !selected ? 0.5 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, chipTextStyle(selected)]}>
                      {g.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Step 4: Equipment */}
          <View style={[styles.page, { width: pageWidth }]}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Equipment</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {EQUIPMENT_CATEGORIES.map((cat) => (
                <View key={cat.category} style={styles.categoryBlock}>
                  <Text style={[styles.categoryTitle, { color: theme.text }]}>
                    {cat.label}
                  </Text>
                  {cat.items.map((item) => {
                    const id = slugify(item);
                    const selected = equipmentIds.includes(id);
                    return (
                      <TouchableOpacity
                        key={item}
                        onPress={() => toggleEquipment(item)}
                        style={styles.equipmentRow}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            {
                              borderColor: selected ? theme.primary : theme.border,
                              backgroundColor: selected ? theme.primary : 'transparent',
                            },
                          ]}
                        >
                          {selected && (
                            <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>
                          )}
                        </View>
                        <Text style={[styles.equipmentText, { color: theme.text }]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Step 5: Injuries / Experience */}
          <View style={[styles.page, { width: pageWidth }]}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>
              Experience & Injuries
            </Text>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Experience Level
            </Text>
            <View style={styles.chipRow}>
              {EXPERIENCE_LEVELS.map((e) => (
                <TouchableOpacity
                  testID={`experience-chip-${e.value}`}
                  key={e.value}
                  onPress={() => setValue('experienceLevel', e.value)}
                  style={[
                    styles.chip,
                    chipStyle(experienceLevel === e.value),
                    { borderWidth: 1, borderColor: theme.border },
                  ]}
                >
                  <Text
                    style={[styles.chipText, chipTextStyle(experienceLevel === e.value)]}
                  >
                    {e.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input
              label="Injuries / Limitations"
              value={watch('injuryNotes')}
              onChangeText={(text) => setValue('injuryNotes', text)}
              placeholder="Any injuries or physical limitations?"
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>

        {/* Navigation buttons */}
        <View style={styles.buttonRow}>
          {step > 0 && (
            <View style={{ flex: 1 }}>
              <Button title="Back" onPress={goBack} variant="outline" />
            </View>
          )}
          <View style={{ flex: 1 }}>
            {step < 4 ? (
              <Button testID="onboarding-next-button" title="Next" onPress={goNext} />
            ) : (
              <Button testID="onboarding-complete-button" title="Complete" onPress={handleComplete} />
            )}
          </View>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  dot: {
    borderRadius: BorderRadius.full,
  },
  errorText: {
    textAlign: 'center',
    marginBottom: Spacing.md,
    fontSize: FontSize.sm,
  },
  page: {
    flex: 1,
    paddingBottom: Spacing.md,
  },
  stepTitle: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.md,
    marginBottom: Spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  unitRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  unitButton: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  categoryBlock: {
    marginBottom: Spacing.md,
  },
  categoryTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  equipmentText: {
    fontSize: FontSize.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
});
