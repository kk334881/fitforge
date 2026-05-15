import { getCatalogDb, Database } from './database';
import { Exercise, Plan } from '@/types';
import { generateId } from '@/utils/id';

export class CatalogRepository {
  private db: Database | null = null;
  private hasFts5: boolean | null = null;

  private async getDb(): Promise<Database> {
    if (!this.db) this.db = await getCatalogDb();
    return this.db;
  }

  private async checkFts5(): Promise<boolean> {
    if (this.hasFts5 !== null) return this.hasFts5;
    const db = await this.getDb();
    try {
      const row = await db.getFirstAsync<{ count: number }>(
        "SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name='exercises_fts'"
      );
      this.hasFts5 = row ? row.count > 0 : false;
    } catch {
      this.hasFts5 = false;
    }
    return this.hasFts5;
  }

  async getExercises(options: {
    category?: string;
    muscle?: string;
    equipment?: string;
    search?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<Exercise[]> {
    const db = await this.getDb();
    let query = 'SELECT * FROM exercises WHERE 1=1';
    const params: (string | number)[] = [];

    if (options.category) {
      query += ' AND category = ?';
      params.push(options.category);
    }
    if (options.muscle) {
      query += ' AND (primary_muscles LIKE ? OR secondary_muscles LIKE ?)';
      params.push(`%"${options.muscle}"%`, `%"${options.muscle}"%`);
    }
    if (options.equipment) {
      query += ' AND equipment_required LIKE ?';
      params.push(`%"${options.equipment}"%`);
    }
    if (options.search) {
      const fts5Available = await this.checkFts5();
      if (fts5Available) {
        query = `SELECT e.* FROM exercises e
                 JOIN exercises_fts fts ON e.rowid = fts.rowid
                 WHERE exercises_fts MATCH ?`;
        params.length = 0;
        params.push(options.search + '*');
        if (options.category) { query += ' AND e.category = ?'; params.push(options.category); }
        if (options.muscle) { query += ' AND (e.primary_muscles LIKE ? OR e.secondary_muscles LIKE ?)'; params.push(`%"${options.muscle}"%`, `%"${options.muscle}"%`); }
      } else {
        query += ' AND (name LIKE ? OR aliases LIKE ?)';
        params.push(`%${options.search}%`, `%${options.search}%`);
        if (options.category) { query += ' AND category = ?'; params.push(options.category); }
        if (options.muscle) { query += ' AND (primary_muscles LIKE ? OR secondary_muscles LIKE ?)'; params.push(`%"${options.muscle}"%`, `%"${options.muscle}"%`); }
      }
    }

    query += ' ORDER BY name';
    if (options.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
      if (options.offset) {
        query += ' OFFSET ?';
        params.push(options.offset);
      }
    }

    const rows = await db.getAllAsync<ExerciseRow>(query, params);
    return rows.map((r) => this.mapExercise(r));
  }

  async getExerciseById(id: string): Promise<Exercise | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', [id]);
    return row ? this.mapExercise(row) : null;
  }

  async getPlans(): Promise<Plan[]> {
    const db = await this.getDb();
    const planRows = await db.getAllAsync<{
      id: string; name: string; description: string | null; goals: string;
      level: string; duration_weeks: number; days_per_week: number;
      equipment_required: string | null; thumbnail_url: string | null;
      author: string | null; tags: string | null; version: number; updated_at: string;
    }>('SELECT * FROM curated_plans ORDER BY name');

    const plans: Plan[] = [];
    for (const pr of planRows) {
      const weekRows = await db.getAllAsync<{ id: string; plan_id: string; week_num: number }>(
        'SELECT * FROM plan_weeks WHERE plan_id = ? ORDER BY week_num', [pr.id]
      );
      const weeks = [];
      for (const wr of weekRows) {
        const dayRows = await db.getAllAsync<{
          id: string; week_id: string; plan_id: string; day_num: number;
          name: string; is_rest: number; focus: string | null;
        }>('SELECT * FROM plan_days WHERE week_id = ? ORDER BY day_num', [wr.id]);
        const days = [];
        for (const dr of dayRows) {
          const exRows = await db.getAllAsync<{
            id: string; day_id: string; exercise_id: string; order_num: number;
            sets: number | null; reps: string | null; rest_secs: number | null;
            tempo: string | null; notes: string | null; superset_group: string | null;
          }>('SELECT * FROM plan_exercises WHERE day_id = ? ORDER BY order_num', [dr.id]);
          days.push({
            id: dr.id, dayNum: dr.day_num, name: dr.name,
            isRest: dr.is_rest === 1, focus: dr.focus || undefined,
            exercises: exRows.map((er) => ({
              id: er.id, exerciseId: er.exercise_id, orderNum: er.order_num,
              sets: er.sets || undefined, reps: er.reps || undefined,
              restSecs: er.rest_secs || undefined, tempo: er.tempo || undefined,
              notes: er.notes || undefined, supersetGroup: er.superset_group || undefined,
            })),
          });
        }
        weeks.push({ weekNum: wr.week_num, days });
      }

      plans.push({
        id: pr.id, name: pr.name, description: pr.description || undefined,
        goals: JSON.parse(pr.goals), level: pr.level as Plan['level'],
        durationWeeks: pr.duration_weeks, daysPerWeek: pr.days_per_week,
        equipmentRequired: pr.equipment_required ? JSON.parse(pr.equipment_required) : [],
        thumbnailUrl: pr.thumbnail_url || undefined, author: pr.author || undefined,
        tags: pr.tags ? JSON.parse(pr.tags) : [], weeks,
        type: 'curated', version: pr.version, updatedAt: pr.updated_at,
      });
    }
    return plans;
  }

  async seedCatalog(exercises: Exercise[], muscles: { id: string; name: string; group_name: string }[], equipment: { id: string; name: string; category: string }[]): Promise<void> {
    const db = await this.getDb();
    await db.withTransactionAsync(async () => {
      for (const m of muscles) {
        await db.runAsync('INSERT OR IGNORE INTO muscles (id, name, group_name) VALUES (?, ?, ?)', [m.id, m.name, m.group_name]);
      }
      for (const e of equipment) {
        await db.runAsync('INSERT OR IGNORE INTO equipment (id, name, category) VALUES (?, ?, ?)', [e.id, e.name, e.category]);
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
    });
  }

  async getMusclesForExercises(exerciseIds: string[]): Promise<Map<string, string[]>> {
    if (exerciseIds.length === 0) return new Map();
    const db = await this.getDb();
    const placeholders = exerciseIds.map(() => '?').join(', ');
    const rows = await db.getAllAsync<{ id: string; primary_muscles: string }>(
      `SELECT id, primary_muscles FROM exercises WHERE id IN (${placeholders})`,
      exerciseIds
    );
    const map = new Map<string, string[]>();
    rows.forEach((r) => map.set(r.id, JSON.parse(r.primary_muscles || '[]')));
    return map;
  }

  async createCustomExercise(data: {
    name: string;
    category: Exercise['category'];
    primaryMuscles: string[];
    equipmentRequired: string[];
    loggingType: Exercise['loggingType'];
    instructions: string[];
  }): Promise<Exercise> {
    const db = await this.getDb();
    const id = generateId();
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO exercises (id, name, aliases, category, movement_pattern, primary_muscles,
          secondary_muscles, equipment_required, difficulty, force_type, mechanic, logging_type,
          instructions, common_mistakes, tips, video_url, thumbnail_url, cal_burn_formula, mets_value,
          safer_variant_id, harder_variant_id, is_custom, version, updated_at)
         VALUES (?, ?, '[]', ?, null, ?, '[]', ?, 3, null, null, ?, ?, '[]', '[]', null, null, null, null, null, null, 1, 1, ?)`,
        [
          id, data.name, data.category,
          JSON.stringify(data.primaryMuscles),
          JSON.stringify(data.equipmentRequired),
          data.loggingType,
          JSON.stringify(data.instructions),
          now,
        ]
      );
      if (await this.checkFts5()) {
        await db.runAsync(
          'INSERT INTO exercises_fts(rowid, id, name, aliases) SELECT rowid, id, name, aliases FROM exercises WHERE id = ?',
          [id]
        );
      }
    });

    return {
      id, name: data.name, aliases: [], category: data.category,
      primaryMuscles: data.primaryMuscles, secondaryMuscles: [],
      equipmentRequired: data.equipmentRequired, difficulty: 3,
      loggingType: data.loggingType, instructions: data.instructions,
      commonMistakes: [], tips: [], isCustom: true, version: 1, updatedAt: now,
    };
  }

  async getAlternatives(exercise: Exercise, limit = 10): Promise<Exercise[]> {
    const db = await this.getDb();
    const params: (string | number)[] = [exercise.id];
    let muscleFilter = '';

    if (exercise.primaryMuscles.length > 0) {
      const clauses = exercise.primaryMuscles.map(() => 'primary_muscles LIKE ?');
      muscleFilter = ` AND (${clauses.join(' OR ')})`;
      exercise.primaryMuscles.forEach((m) => params.push(`%"${m}"%`));
    } else {
      muscleFilter = ' AND category = ?';
      params.push(exercise.category);
    }

    params.push(exercise.difficulty, limit);

    const rows = await db.getAllAsync<ExerciseRow>(
      `SELECT * FROM exercises WHERE id != ?${muscleFilter} ORDER BY ABS(difficulty - ?) LIMIT ?`,
      params
    );
    return rows.map((r) => this.mapExercise(r));
  }

  private mapExercise(r: ExerciseRow): Exercise {
    return {
      id: r.id, name: r.name, aliases: JSON.parse(r.aliases || '[]'),
      category: r.category as Exercise['category'],
      movementPattern: (r.movement_pattern as Exercise['movementPattern']) || undefined,
      primaryMuscles: JSON.parse(r.primary_muscles),
      secondaryMuscles: JSON.parse(r.secondary_muscles || '[]'),
      equipmentRequired: JSON.parse(r.equipment_required || '[]'),
      difficulty: r.difficulty as Exercise['difficulty'],
      forceType: (r.force_type as Exercise['forceType']) || undefined,
      mechanic: (r.mechanic as Exercise['mechanic']) || undefined,
      loggingType: r.logging_type as Exercise['loggingType'],
      instructions: JSON.parse(r.instructions),
      commonMistakes: JSON.parse(r.common_mistakes || '[]'),
      tips: JSON.parse(r.tips || '[]'),
      videoUrl: r.video_url || undefined,
      thumbnailUrl: r.thumbnail_url || undefined,
      calBurnFormula: r.cal_burn_formula || undefined,
      metsValue: r.mets_value || undefined,
      saferVariantId: r.safer_variant_id || undefined,
      harderVariantId: r.harder_variant_id || undefined,
      isCustom: r.is_custom === 1,
      version: r.version,
      updatedAt: r.updated_at,
    };
  }
}

type ExerciseRow = {
  id: string; name: string; aliases: string; category: string;
  movement_pattern: string | null; primary_muscles: string; secondary_muscles: string | null;
  equipment_required: string | null; difficulty: number; force_type: string | null;
  mechanic: string | null; logging_type: string; instructions: string;
  common_mistakes: string | null; tips: string | null; video_url: string | null;
  thumbnail_url: string | null; cal_burn_formula: string | null; mets_value: number | null;
  safer_variant_id: string | null; harder_variant_id: string | null;
  is_custom: number; version: number; updated_at: string;
};

export const catalogRepo = new CatalogRepository();
