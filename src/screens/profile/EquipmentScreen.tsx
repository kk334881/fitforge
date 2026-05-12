import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ScreenWrapper, Button, Card } from '@/components/ui';
import { useTheme, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import { EQUIPMENT_CATEGORIES } from '@/constants/exerciseCategories';
import { useAuthStore } from '@/stores';
import { userRepo } from '@/services/db';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export default function EquipmentScreen() {
  const theme = useTheme();
  const { user, setUser } = useAuthStore();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user?.equipmentIds) {
      setSelected(new Set(user.equipmentIds));
    }
  }, [user?.equipmentIds]);

  const toggleItem = (item: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const id = slugify(item);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!user) return;
    const equipmentIds = Array.from(selected);
    await userRepo.updateUser(user.id, { equipmentIds });
    setUser({ ...user, equipmentIds });
  };

  return (
    <ScreenWrapper>
      <Text style={[styles.title, { color: theme.text }]}>Equipment</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Select the equipment you have available.
      </Text>

      {EQUIPMENT_CATEGORIES.map((category) => (
        <Card key={category.category} style={styles.categoryCard}>
          <Text style={[styles.categoryTitle, { color: theme.text }]}>
            {category.label}
          </Text>
          {category.items.map((item) => {
            const id = slugify(item);
            const isSelected = selected.has(id);
            return (
              <TouchableOpacity
                key={item}
                activeOpacity={0.7}
                onPress={() => toggleItem(item)}
                style={styles.itemRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: isSelected ? theme.primary : theme.border,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  {isSelected && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
                <Text style={[styles.itemText, { color: theme.text }]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>
      ))}

      <Button title="Save" onPress={handleSave} style={styles.saveButton} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
  },
  categoryCard: {
    marginBottom: Spacing.md,
  },
  categoryTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkmark: {
    color: '#fff',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  itemText: {
    fontSize: FontSize.md,
  },
  saveButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
});
