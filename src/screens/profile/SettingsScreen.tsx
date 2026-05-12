import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { ScreenWrapper, Button, Input, Card } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { useAuthStore } from '@/stores';
import { userRepo } from '@/services/db';
import { UnitSystem } from '@/types';

type ThemeMode = 'system' | 'light' | 'dark';

export default function SettingsScreen() {
  const theme = useTheme();
  const { user, setUser } = useAuthStore();

  const [units, setUnits] = useState<UnitSystem>('metric');
  const [restTimer, setRestTimer] = useState('90');
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [notifications, setNotifications] = useState(false);
  const [driveSync, setDriveSync] = useState(false);

  useEffect(() => {
    if (user) {
      setUnits(user.units);
      setRestTimer(String(user.restTimerDefault));
      setDriveSync(user.driveEnabled);
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    const restTimerSecs = parseInt(restTimer, 10) || 90;
    const updates = {
      units,
      restTimerDefault: restTimerSecs,
      driveEnabled: driveSync,
    };
    await userRepo.updateUser(user.id, updates);
    setUser({ ...user, ...updates });
  };

  const renderThemeOption = (mode: ThemeMode, label: string) => {
    const isActive = themeMode === mode;
    return (
      <TouchableOpacity
        key={mode}
        activeOpacity={0.7}
        onPress={() => setThemeMode(mode)}
        style={[
          styles.themeOption,
          {
            backgroundColor: isActive ? theme.primary + '15' : theme.surfaceVariant,
            borderColor: isActive ? theme.primary : theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.themeOptionText,
            { color: isActive ? theme.primary : theme.text },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Settings</Text>

      <Card>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Units</Text>
        <View style={styles.unitRow}>
          {(['metric', 'imperial'] as UnitSystem[]).map((u) => {
            const isActive = units === u;
            return (
              <TouchableOpacity
                key={u}
                activeOpacity={0.7}
                onPress={() => setUnits(u)}
                style={[
                  styles.unitButton,
                  {
                    backgroundColor: isActive ? theme.primary : theme.surfaceVariant,
                    borderColor: isActive ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.unitButtonText,
                    { color: isActive ? '#fff' : theme.text },
                  ]}
                >
                  {u === 'metric' ? 'Metric' : 'Imperial'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.divider} />

        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Rest Timer Default (seconds)
        </Text>
        <Input
          placeholder="90"
          value={restTimer}
          onChangeText={setRestTimer}
          keyboardType="numeric"
        />

        <View style={styles.divider} />

        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Theme</Text>
        <View style={styles.themeRow}>
          {renderThemeOption('system', 'System')}
          {renderThemeOption('light', 'Light')}
          {renderThemeOption('dark', 'Dark')}
        </View>

        <View style={styles.divider} />

        <View style={styles.toggleRow}>
          <Text style={[styles.toggleLabel, { color: theme.text }]}>Notifications</Text>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            thumbColor={notifications ? theme.primary : theme.textMuted}
            trackColor={{ false: theme.border, true: theme.primary + '60' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleLabelCol}>
            <Text style={[styles.toggleLabel, { color: theme.text }]}>Google Drive Sync</Text>
            <Text style={[styles.toggleSublabel, { color: theme.textMuted }]}>
              Coming in Phase 2
            </Text>
          </View>
          <Switch
            value={driveSync}
            onValueChange={setDriveSync}
            thumbColor={driveSync ? theme.primary : theme.textMuted}
            trackColor={{ false: theme.border, true: theme.primary + '60' }}
          />
        </View>
      </Card>

      <Card style={styles.aboutCard}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>About</Text>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: theme.text }]}>App Version</Text>
          <Text style={[styles.aboutValue, { color: theme.textSecondary }]}>1.0.0</Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: theme.text }]}>Privacy Policy</Text>
          <Text style={[styles.aboutValue, { color: theme.primary }]}>View →</Text>
        </TouchableOpacity>
      </Card>

      <Button title="Save" onPress={handleSave} style={styles.saveButton} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  unitRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  unitButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  unitButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  divider: {
    height: 1,
    backgroundColor: 'transparent',
    marginVertical: Spacing.md,
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  themeOption: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeOptionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  toggleLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  toggleLabelCol: {
    flex: 1,
  },
  toggleSublabel: {
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
  aboutCard: {
    marginTop: Spacing.md,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  aboutLabel: {
    fontSize: FontSize.md,
  },
  aboutValue: {
    fontSize: FontSize.md,
  },
  saveButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
});
