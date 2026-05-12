import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, getDay } from 'date-fns';
import { ScreenWrapper, Button, Card } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { RootStackParamList } from '@/app/navigation/types';
import { JournalEntry } from '@/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MOOD_EMOJIS: Record<number, string> = {
  1: '😞',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
};

// In-memory store until Phase 3 persistence
let globalEntries: JournalEntry[] = [];

export function addJournalEntry(entry: JournalEntry): void {
  globalEntries = [entry, ...globalEntries];
}

export function updateJournalEntry(entry: JournalEntry): void {
  globalEntries = globalEntries.map((e) => (e.id === entry.id ? entry : e));
}

export function getJournalEntry(id: string): JournalEntry | undefined {
  return globalEntries.find((e) => e.id === id);
}

export default function JournalScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentMonth] = useState(new Date());

  useFocusEffect(
    useCallback(() => {
      setEntries([...globalEntries]);
    }, [])
  );

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const firstDayOffset = getDay(monthStart);

  const entriesForDay = (day: Date): JournalEntry[] => {
    return entries.filter((e) => {
      try {
        return isSameDay(parseISO(e.date), day);
      } catch {
        return false;
      }
    });
  };

  const hasEntry = (day: Date): boolean => entriesForDay(day).length > 0;

  const recentEntries = entries.slice(0, 10);

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Journal</Text>

      {/* Calendar Placeholder */}
      <Card style={styles.calendarCard}>
        <Text style={[styles.monthLabel, { color: theme.text }]}>
          {format(currentMonth, 'MMMM yyyy')}
        </Text>
        <View style={styles.calendarGrid}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <Text key={`h-${i}`} style={[styles.dayLabel, { color: theme.textMuted }]}>
              {d}
            </Text>
          ))}
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <View key={`blank-${i}`} style={styles.dayCell} />
          ))}
          {daysInMonth.map((day) => {
            const marked = hasEntry(day);
            return (
              <View
                key={day.toISOString()}
                style={[
                  styles.dayCell,
                  marked && { backgroundColor: theme.primary + '20' },
                ]}
              >
                <Text style={[styles.dayText, { color: theme.text }]}>
                  {format(day, 'd')}
                </Text>
                {marked && <View style={[styles.dot, { backgroundColor: theme.primary }]} />}
              </View>
            );
          })}
        </View>
      </Card>

      <Button
        title="+ New Entry"
        onPress={() => navigation.navigate('JournalEntry', {})}
        style={styles.newButton}
      />

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Recent Entries</Text>

      {recentEntries.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No journal entries yet. Start journaling your fitness journey!
          </Text>
        </View>
      ) : (
        recentEntries.map((entry) => (
          <TouchableOpacity
            key={entry.id}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('JournalEntry', { entryId: entry.id })}
          >
            <Card style={styles.entryCard}>
              <View style={styles.entryRow}>
                <View style={styles.entryInfo}>
                  <Text style={[styles.entryDate, { color: theme.textSecondary }]}>
                    {entry.date}
                  </Text>
                  <Text style={[styles.entryTitle, { color: theme.text }]}>
                    {entry.title || 'Untitled Entry'}
                  </Text>
                </View>
                {entry.mood && (
                  <Text style={styles.moodEmoji}>{MOOD_EMOJIS[entry.mood]}</Text>
                )}
              </View>
            </Card>
          </TouchableOpacity>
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
  calendarCard: {
    padding: Spacing.md,
  },
  monthLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayLabel: {
    width: '12.5%',
    textAlign: 'center',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  dayCell: {
    width: '12.5%',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  dayText: {
    fontSize: FontSize.sm,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  newButton: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.md,
    textAlign: 'center',
  },
  entryCard: {
    marginBottom: Spacing.sm,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryInfo: {
    flex: 1,
  },
  entryDate: {
    fontSize: FontSize.xs,
    marginBottom: Spacing.xs,
  },
  entryTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  moodEmoji: {
    fontSize: FontSize.xl,
    marginLeft: Spacing.md,
  },
});
