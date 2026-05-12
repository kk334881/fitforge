import { getUserDb, Database } from './database';
import { WorkoutSession, WorkoutSet, PersonalRecord } from '@/types';

export class WorkoutRepository {
  private db: Database | null = null;

  private async getDb(): Promise<Database> {
    if (!this.db) this.db = await getUserDb();
    return this.db;
  }

  async createSession(session: WorkoutSession): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO workout_sessions (id, user_id, plan_id, plan_day_id, name, status, started_at,
        ended_at, duration_secs, total_volume_kg, estimated_cals, energy_rating, difficulty_rating,
        notes, equipment_used, source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.id, session.userId, session.planId || null, session.planDayId || null,
        session.name, session.status, session.startedAt, session.endedAt || null,
        session.durationSecs || null, session.totalVolumeKg || null, session.estimatedCals || null,
        session.energyRating || null, session.difficultyRating || null, session.notes || null,
        JSON.stringify(session.equipmentUsed), session.source, session.startedAt, session.startedAt,
      ]
    );
  }

  async updateSession(sessionId: string, updates: Partial<WorkoutSession>): Promise<void> {
    const db = await this.getDb();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }
    if (updates.endedAt !== undefined) { fields.push('ended_at = ?'); values.push(updates.endedAt || null); }
    if (updates.durationSecs !== undefined) { fields.push('duration_secs = ?'); values.push(updates.durationSecs); }
    if (updates.totalVolumeKg !== undefined) { fields.push('total_volume_kg = ?'); values.push(updates.totalVolumeKg); }
    if (updates.estimatedCals !== undefined) { fields.push('estimated_cals = ?'); values.push(updates.estimatedCals); }
    if (updates.energyRating !== undefined) { fields.push('energy_rating = ?'); values.push(updates.energyRating); }
    if (updates.difficultyRating !== undefined) { fields.push('difficulty_rating = ?'); values.push(updates.difficultyRating); }
    if (updates.notes !== undefined) { fields.push('notes = ?'); values.push(updates.notes || null); }

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(sessionId);

    if (fields.length > 1) {
      await db.runAsync(`UPDATE workout_sessions SET ${fields.join(', ')} WHERE id = ?`, values);
    }
  }

  async addSet(set: WorkoutSet): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO workout_sets (id, session_id, exercise_id, exercise_name, set_number, set_type,
        reps, weight_kg, duration_secs, distance_m, feeling, notes, rest_after_secs, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        set.id, set.sessionId, set.exerciseId, set.exerciseName, set.setNumber, set.setType,
        set.reps || null, set.weightKg || null, set.durationSecs || null, set.distanceM || null,
        set.feeling || null, set.notes || null, set.restAfterSecs || null, set.completedAt,
      ]
    );
  }

  async getSessions(userId: string, limit = 50): Promise<WorkoutSession[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string; user_id: string; plan_id: string | null; plan_day_id: string | null;
      name: string; status: string; started_at: string; ended_at: string | null;
      duration_secs: number | null; total_volume_kg: number | null; estimated_cals: number | null;
      energy_rating: number | null; difficulty_rating: number | null; notes: string | null;
      equipment_used: string; source: string;
    }>(
      'SELECT * FROM workout_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT ?',
      [userId, limit]
    );
    return rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      planId: r.plan_id || undefined,
      planDayId: r.plan_day_id || undefined,
      name: r.name,
      status: r.status as WorkoutSession['status'],
      startedAt: r.started_at,
      endedAt: r.ended_at || undefined,
      durationSecs: r.duration_secs || undefined,
      totalVolumeKg: r.total_volume_kg || undefined,
      estimatedCals: r.estimated_cals || undefined,
      energyRating: (r.energy_rating as WorkoutSession['energyRating']) || undefined,
      difficultyRating: (r.difficulty_rating as WorkoutSession['difficultyRating']) || undefined,
      notes: r.notes || undefined,
      equipmentUsed: JSON.parse(r.equipment_used || '[]'),
      source: r.source as WorkoutSession['source'],
    }));
  }

  async getSession(sessionId: string): Promise<WorkoutSession | null> {
    const db = await this.getDb();
    const r = await db.getFirstAsync<{
      id: string; user_id: string; plan_id: string | null; plan_day_id: string | null;
      name: string; status: string; started_at: string; ended_at: string | null;
      duration_secs: number | null; total_volume_kg: number | null; estimated_cals: number | null;
      energy_rating: number | null; difficulty_rating: number | null; notes: string | null;
      equipment_used: string; source: string;
    }>('SELECT * FROM workout_sessions WHERE id = ?', [sessionId]);

    if (!r) return null;
    return {
      id: r.id, userId: r.user_id, planId: r.plan_id || undefined, planDayId: r.plan_day_id || undefined,
      name: r.name, status: r.status as WorkoutSession['status'], startedAt: r.started_at,
      endedAt: r.ended_at || undefined, durationSecs: r.duration_secs || undefined,
      totalVolumeKg: r.total_volume_kg || undefined, estimatedCals: r.estimated_cals || undefined,
      energyRating: (r.energy_rating as WorkoutSession['energyRating']) || undefined,
      difficultyRating: (r.difficulty_rating as WorkoutSession['difficultyRating']) || undefined,
      notes: r.notes || undefined, equipmentUsed: JSON.parse(r.equipment_used || '[]'),
      source: r.source as WorkoutSession['source'],
    };
  }

  async getSets(sessionId: string): Promise<WorkoutSet[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string; session_id: string; exercise_id: string; exercise_name: string;
      set_number: number; set_type: string; reps: number | null; weight_kg: number | null;
      duration_secs: number | null; distance_m: number | null; feeling: string | null;
      notes: string | null; rest_after_secs: number | null; completed_at: string;
    }>(
      'SELECT * FROM workout_sets WHERE session_id = ? ORDER BY set_number',
      [sessionId]
    );
    return rows.map((r) => ({
      id: r.id, sessionId: r.session_id, exerciseId: r.exercise_id, exerciseName: r.exercise_name,
      setNumber: r.set_number, setType: r.set_type as WorkoutSet['setType'],
      reps: r.reps || undefined, weightKg: r.weight_kg || undefined,
      durationSecs: r.duration_secs || undefined, distanceM: r.distance_m || undefined,
      feeling: (r.feeling as WorkoutSet['feeling']) || undefined, notes: r.notes || undefined,
      restAfterSecs: r.rest_after_secs || undefined, completedAt: r.completed_at,
    }));
  }

  async getLastSessionSets(userId: string, exerciseId: string): Promise<WorkoutSet[]> {
    const db = await this.getDb();
    const session = await db.getFirstAsync<{ id: string }>(
      `SELECT ws.id FROM workout_sessions ws
       JOIN workout_sets wset ON ws.id = wset.session_id
       WHERE ws.user_id = ? AND wset.exercise_id = ? AND ws.status = 'completed'
       ORDER BY ws.started_at DESC LIMIT 1`,
      [userId, exerciseId]
    );
    if (!session) return [];
    return this.getSets(session.id);
  }

  async getPersonalRecords(userId: string): Promise<PersonalRecord[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string; user_id: string; exercise_id: string; metric: string;
      value: number; achieved_at: string; session_id: string | null;
      exercise_name: string | null;
    }>(
      `SELECT pr.*,
         (SELECT ws.exercise_name FROM workout_sets ws WHERE ws.exercise_id = pr.exercise_id LIMIT 1) AS exercise_name
       FROM personal_records pr
       WHERE pr.user_id = ?
       ORDER BY pr.achieved_at DESC`,
      [userId]
    );
    return rows.map((r) => ({
      id: r.id, userId: r.user_id, exerciseId: r.exercise_id,
      exerciseName: r.exercise_name || r.exercise_id,
      metric: r.metric as PersonalRecord['metric'],
      value: r.value, achievedAt: r.achieved_at, sessionId: r.session_id || undefined,
    }));
  }

  async getWeeklyExerciseVolumes(userId: string): Promise<{ exerciseId: string; exerciseName: string; volumeKg: number }[]> {
    const db = await this.getDb();
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const rows = await db.getAllAsync<{ exercise_id: string; exercise_name: string; volume_kg: number }>(
      `SELECT ws.exercise_id, ws.exercise_name,
         COALESCE(SUM(ws.reps * ws.weight_kg), 0) AS volume_kg
       FROM workout_sets ws
       JOIN workout_sessions sess ON ws.session_id = sess.id
       WHERE sess.user_id = ? AND sess.started_at >= ? AND sess.status = 'completed'
       GROUP BY ws.exercise_id, ws.exercise_name`,
      [userId, since]
    );
    return rows.map((r) => ({
      exerciseId: r.exercise_id,
      exerciseName: r.exercise_name,
      volumeKg: r.volume_kg,
    }));
  }

  async savePersonalRecord(record: PersonalRecord): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO personal_records (id, user_id, exercise_id, metric, value, achieved_at, session_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [record.id, record.userId, record.exerciseId, record.metric, record.value, record.achievedAt, record.sessionId || null]
    );
  }
}

export const workoutRepo = new WorkoutRepository();
