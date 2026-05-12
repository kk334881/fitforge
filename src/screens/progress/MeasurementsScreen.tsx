import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { ScreenWrapper, Button, Input, Card } from '@/components/ui';
import { useTheme, Spacing, FontSize, FontWeight } from '@/constants/theme';
import { useAuthStore, useProgressStore } from '@/stores';
import { userRepo } from '@/services/db';
import { BodyMeasurements } from '@/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateInput(str: string): Date | null {
  const parts = str.split('-').map(Number);
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  if (isNaN(date.getTime())) return null;
  return date;
}

function kgToLbs(kg: number): number {
  return kg * 2.20462;
}

function lbsToKg(lbs: number): number {
  return lbs / 2.20462;
}

function cmToIn(cm: number): number {
  return cm * 0.393701;
}

function inToCm(inches: number): number {
  return inches / 0.393701;
}

function formatNumber(n: number | undefined, digits = 1): string {
  return n !== undefined && !isNaN(n) ? n.toFixed(digits) : '';
}

function parseNumber(str: string): number | undefined {
  const n = parseFloat(str);
  return isNaN(n) ? undefined : n;
}

type MeasurementField =
  | 'weight'
  | 'chest'
  | 'waist'
  | 'hips'
  | 'biceps'
  | 'thighs'
  | 'calves'
  | 'neck'
  | 'bodyFat';

export default function MeasurementsScreen() {
  const theme = useTheme();
  const user = useAuthStore((state) => state.user);
  const measurements = useProgressStore((state) => state.measurements);
  const addMeasurement = useProgressStore((state) => state.addMeasurement);
  const setMeasurements = useProgressStore((state) => state.setMeasurements);

  const isImperial = user?.units === 'imperial';

  const [dateStr, setDateStr] = useState(formatDateInput(new Date()));
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [biceps, setBiceps] = useState('');
  const [thighs, setThighs] = useState('');
  const [calves, setCalves] = useState('');
  const [neck, setNeck] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const meas = await userRepo.getMeasurements(user.id, 50);
        setMeasurements(meas);
      } catch (e) {
        console.error('Failed to load measurements', e);
      }
    }
    load();
  }, [user, setMeasurements]);

  const unitLabel = isImperial ? 'in' : 'cm';
  const weightUnit = isImperial ? 'lbs' : 'kg';

  const convertToMetric = (field: MeasurementField, value: string): number | undefined => {
    const n = parseNumber(value);
    if (n === undefined) return undefined;
    if (field === 'weight' && isImperial) return lbsToKg(n);
    if (field !== 'weight' && field !== 'bodyFat' && isImperial) return inToCm(n);
    return n;
  };

  const convertFromMetric = (field: MeasurementField, value: number | undefined): string => {
    if (value === undefined) return '';
    if (field === 'weight' && isImperial) return formatNumber(kgToLbs(value));
    if (field !== 'weight' && field !== 'bodyFat' && isImperial) return formatNumber(cmToIn(value));
    return formatNumber(value);
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to log measurements.');
      return;
    }
    const dateObj = parseDateInput(dateStr);
    if (!dateObj) {
      Alert.alert('Invalid Date', 'Please enter a valid date in YYYY-MM-DD format.');
      return;
    }
    setSaving(true);
    try {
      const measurement: BodyMeasurements = {
        id: generateId(),
        userId: user.id,
        date: dateObj.toISOString(),
        weightKg: convertToMetric('weight', weight),
        chestCm: convertToMetric('chest', chest),
        waistCm: convertToMetric('waist', waist),
        hipsCm: convertToMetric('hips', hips),
        bicepLCm: convertToMetric('biceps', biceps),
        bicepRCm: convertToMetric('biceps', biceps),
        thighLCm: convertToMetric('thighs', thighs),
        thighRCm: convertToMetric('thighs', thighs),
        calfLCm: convertToMetric('calves', calves),
        calfRCm: convertToMetric('calves', calves),
        neckCm: convertToMetric('neck', neck),
        bodyFatPct: parseNumber(bodyFat),
      };
      await userRepo.addMeasurement(measurement);
      addMeasurement(measurement);
      Alert.alert('Saved!', 'Your measurements have been logged.');
      // Reset form
      setWeight('');
      setChest('');
      setWaist('');
      setHips('');
      setBiceps('');
      setThighs('');
      setCalves('');
      setNeck('');
      setBodyFat('');
    } catch (e) {
      console.error('Save measurement failed', e);
      Alert.alert('Error', 'Failed to save measurements.');
    } finally {
      setSaving(false);
    }
  };

  const history = useMemo(() => measurements.slice(0, 10), [measurements]);

  const renderField = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    unit: string,
    keyboardType: 'default' | 'numeric' = 'numeric'
  ) => (
    <View style={styles.field}>
      <Input
        label={`${label} (${unit})`}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        placeholder="0"
      />
    </View>
  );

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Log Measurements</Text>

      {/* Date */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Date</Text>
        <Input
          value={dateStr}
          onChangeText={setDateStr}
          placeholder="YYYY-MM-DD"
          keyboardType="default"
        />
      </Card>

      {/* Measurements Form */}
      <Card>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Body Measurements</Text>
        <View style={styles.formRow}>
          {renderField('Weight', weight, setWeight, weightUnit)}
          {renderField('Chest', chest, setChest, unitLabel)}
        </View>
        <View style={styles.formRow}>
          {renderField('Waist', waist, setWaist, unitLabel)}
          {renderField('Hips', hips, setHips, unitLabel)}
        </View>
        <View style={styles.formRow}>
          {renderField('Biceps', biceps, setBiceps, unitLabel)}
          {renderField('Thighs', thighs, setThighs, unitLabel)}
        </View>
        <View style={styles.formRow}>
          {renderField('Calves', calves, setCalves, unitLabel)}
          {renderField('Neck', neck, setNeck, unitLabel)}
        </View>
        <View style={styles.formRow}>
          {renderField('Body Fat %', bodyFat, setBodyFat, '%')}
          <View style={styles.field} />
        </View>
        <Button
          title={saving ? 'Saving...' : 'Save Measurements'}
          variant="primary"
          onPress={handleSave}
          loading={saving}
        />
      </Card>

      {/* History */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>HISTORY</Text>
      {history.length === 0 ? (
        <Text style={[styles.emptyText, { color: theme.textMuted }]}>
          No measurements logged yet.
        </Text>
      ) : (
        history.map((m) => (
          <Card key={m.id}>
            <Text style={[styles.historyDate, { color: theme.text }]}>
              {new Date(m.date).toLocaleDateString()}
            </Text>
            <View style={styles.historyGrid}>
              {m.weightKg !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Weight</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('weight', m.weightKg)} {weightUnit}
                  </Text>
                </View>
              )}
              {m.chestCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Chest</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('chest', m.chestCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.waistCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Waist</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('waist', m.waistCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.hipsCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Hips</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('hips', m.hipsCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.bicepLCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Biceps</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('biceps', m.bicepLCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.thighLCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Thighs</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('thighs', m.thighLCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.calfLCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Calves</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('calves', m.calfLCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.neckCm !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Neck</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {convertFromMetric('neck', m.neckCm)} {unitLabel}
                  </Text>
                </View>
              )}
              {m.bodyFatPct !== undefined && (
                <View style={styles.historyItem}>
                  <Text style={[styles.historyLabel, { color: theme.textMuted }]}>Body Fat</Text>
                  <Text style={[styles.historyValue, { color: theme.text }]}>
                    {m.bodyFatPct.toFixed(1)}%
                  </Text>
                </View>
              )}
            </View>
          </Card>
        ))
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
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  field: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: Spacing.lg,
    fontSize: FontSize.md,
  },
  historyDate: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  historyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  historyItem: {
    minWidth: '28%',
  },
  historyLabel: {
    fontSize: FontSize.xs,
    marginBottom: Spacing.xs,
  },
  historyValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
});
