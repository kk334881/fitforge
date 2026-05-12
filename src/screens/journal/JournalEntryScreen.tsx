import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/app/navigation/types';
import { ScreenWrapper, Button, Input, Card } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { JournalEntry } from '@/types';
import { addJournalEntry, updateJournalEntry, getJournalEntry } from './JournalScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'JournalEntry'>;

const MOOD_EMOJIS: Record<number, string> = {
  1: '😞',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
};

export default function JournalEntryScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { entryId, sessionId } = route.params || {};

  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>(undefined);
  const [photos, setPhotos] = useState<string[]>([]);

  useEffect(() => {
    if (entryId) {
      const existing = getJournalEntry(entryId);
      if (existing) {
        setDate(existing.date);
        setTitle(existing.title || '');
        setBody(existing.body || '');
        setMood(existing.mood);
      }
    }
  }, [entryId]);

  const handleSave = () => {
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id: entryId || `entry_${Date.now()}`,
      userId: 'local-user',
      sessionId,
      date,
      title: title || undefined,
      body: body || undefined,
      mood,
      createdAt: entryId ? (getJournalEntry(entryId)?.createdAt ?? now) : now,
      updatedAt: now,
    };

    if (entryId) {
      updateJournalEntry(entry);
    } else {
      addJournalEntry(entry);
    }

    navigation.goBack();
  };

  const handleAddPhoto = () => {
    // Placeholder for photo attachment
    setPhotos((prev) => [...prev, `photo_${Date.now()}`]);
  };

  const isValid = date.length > 0;

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>
        {entryId ? 'Edit Entry' : 'New Entry'}
      </Text>

      <Card>
        <Input
          label="Date"
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
        />

        <Input
          label="Title"
          placeholder="Entry title..."
          value={title}
          onChangeText={setTitle}
        />

        <Input
          label="Body"
          placeholder="How did your workout go?"
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={6}
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Mood</Text>
        <View style={styles.moodRow}>
          {[1, 2, 3, 4, 5].map((m) => (
            <TouchableOpacity
              key={m}
              activeOpacity={0.7}
              onPress={() => setMood(m as 1 | 2 | 3 | 4 | 5)}
              style={[
                styles.moodButton,
                {
                  backgroundColor:
                    mood === m ? theme.primary + '25' : theme.surfaceVariant,
                  borderColor: mood === m ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={styles.moodEmoji}>{MOOD_EMOJIS[m]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary, marginTop: Spacing.md }]}>
          Photos
        </Text>
        <View style={styles.photoRow}>
          {photos.map((photo, index) => (
            <View
              key={photo}
              style={[
                styles.photoPlaceholder,
                { backgroundColor: theme.surfaceVariant, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.photoText, { color: theme.textMuted }]}>
                Photo {index + 1}
              </Text>
            </View>
          ))}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleAddPhoto}
            style={[
              styles.addPhotoButton,
              { backgroundColor: theme.surfaceVariant, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.addPhotoText, { color: theme.primary }]}>Add Photo</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Button
        title="Save"
        onPress={handleSave}
        disabled={!isValid}
        style={styles.saveButton}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  moodButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodEmoji: {
    fontSize: FontSize['2xl'],
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  photoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoText: {
    fontSize: FontSize.xs,
  },
  addPhotoButton: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  saveButton: {
    marginTop: Spacing.lg,
  },
});
