import { getCatalogDb } from '@/services/db';
import { exercises, muscles, equipment, curatedPlans } from '../../../assets/catalog/seedData';

export async function seedCatalogIfNeeded(): Promise<void> {
  const db = await getCatalogDb();
  const meta = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM catalog_meta WHERE key = 'seeded'"
  );
  if (meta?.value === 'true') return;

  // Attempt to create FTS5 (may fail on web WASM builds)
  try {
    await db.execAsync(`
      CREATE VIRTUAL TABLE IF NOT EXISTS exercises_fts USING fts5(
        id UNINDEXED,
        name,
        aliases,
        content='exercises',
        content_rowid='rowid'
      );
    `);
  } catch {
    // FTS5 not available on this platform (e.g. web)
  }

  await db.withTransactionAsync(async () => {
    for (const m of muscles) {
      await db.runAsync(
        'INSERT OR IGNORE INTO muscles (id, name, group_name) VALUES (?, ?, ?)',
        [m.id, m.name, m.group_name]
      );
    }

    for (const e of equipment) {
      await db.runAsync(
        'INSERT OR IGNORE INTO equipment (id, name, category) VALUES (?, ?, ?)',
        [e.id, e.name, e.category]
      );
    }

    for (const ex of exercises) {
      await db.runAsync(
        `INSERT OR IGNORE INTO exercises (id, name, aliases, category, movement_pattern, primary_muscles,
          secondary_muscles, equipment_required, difficulty, force_type, mechanic, logging_type,
          instructions, common_mistakes, tips, video_url, thumbnail_url, cal_burn_formula, mets_value,
          safer_variant_id, harder_variant_id, is_custom, version, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ex.id, ex.name, JSON.stringify(ex.aliases), ex.category, ex.movementPattern || null,
          JSON.stringify(ex.primaryMuscles), JSON.stringify(ex.secondaryMuscles),
          JSON.stringify(ex.equipmentRequired), ex.difficulty, ex.forceType || null,
          ex.mechanic || null, ex.loggingType, JSON.stringify(ex.instructions),
          JSON.stringify(ex.commonMistakes), JSON.stringify(ex.tips), ex.videoUrl || null,
          ex.thumbnailUrl || null, ex.calBurnFormula || null, ex.metsValue || null,
          ex.saferVariantId || null, ex.harderVariantId || null, ex.isCustom ? 1 : 0,
          ex.version, ex.updatedAt,
        ]
      );
    }

    for (const plan of curatedPlans) {
      await db.runAsync(
        `INSERT OR IGNORE INTO curated_plans (id, name, description, goals, level, duration_weeks,
          days_per_week, equipment_required, thumbnail_url, author, tags, version, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          plan.id, plan.name, plan.description || null, JSON.stringify(plan.goals), plan.level,
          plan.durationWeeks, plan.daysPerWeek, JSON.stringify(plan.equipmentRequired),
          plan.thumbnailUrl || null, plan.author || null, JSON.stringify(plan.tags),
          plan.version, plan.updatedAt,
        ]
      );

      for (const week of plan.weeks) {
        const weekId = `${plan.id}_w${week.weekNum}`;
        await db.runAsync(
          'INSERT OR IGNORE INTO plan_weeks (id, plan_id, week_num) VALUES (?, ?, ?)',
          [weekId, plan.id, week.weekNum]
        );

        for (const day of week.days) {
          const dayId = `${weekId}_d${day.dayNum}`;
          await db.runAsync(
            `INSERT OR IGNORE INTO plan_days (id, week_id, plan_id, day_num, name, is_rest, focus)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [dayId, weekId, plan.id, day.dayNum, day.name, day.isRest ? 1 : 0, day.focus || null]
          );

          for (const ex of day.exercises) {
            await db.runAsync(
              `INSERT OR IGNORE INTO plan_exercises (id, day_id, exercise_id, order_num, sets, reps, rest_secs, tempo, notes, superset_group)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                ex.id, dayId, ex.exerciseId, ex.orderNum, ex.sets || null, ex.reps || null,
                ex.restSecs || null, ex.tempo || null, ex.notes || null, ex.supersetGroup || null,
              ]
            );
          }
        }
      }
    }

    await db.runAsync(
      "INSERT OR REPLACE INTO catalog_meta (key, value) VALUES ('seeded', 'true')"
    );
  });
}
