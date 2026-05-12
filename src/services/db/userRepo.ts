import { getUserDb, Database } from './database';
import { UserProfile, FitnessGoal, BodyMeasurements } from '@/types';

export class UserRepository {
  private db: Database | null = null;

  private async getDb(): Promise<Database> {
    if (!this.db) this.db = await getUserDb();
    return this.db;
  }

  async createUser(user: UserProfile): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO users (id, email, name, avatar_url, date_of_birth, gender, height_cm, weight_kg,
        experience_level, units, rest_timer_secs, injury_notes, drive_enabled, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, user.email, user.name, user.avatarUrl || null, user.dateOfBirth || null,
        user.gender || null, user.heightCm || null, user.weightKg || null,
        user.experienceLevel || null, user.units, user.restTimerDefault, user.injuryNotes || null,
        user.driveEnabled ? 1 : 0, user.lastSyncedAt, user.createdAt, user.updatedAt,
      ]
    );

    for (const goal of user.fitnessGoals) {
      await db.runAsync('INSERT INTO user_goals (user_id, goal) VALUES (?, ?)', [user.id, goal]);
    }

    for (const eqId of user.equipmentIds) {
      await db.runAsync('INSERT INTO user_equipment (user_id, equipment_id) VALUES (?, ?)', [user.id, eqId]);
    }
  }

  async getUser(userId: string): Promise<UserProfile | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{
      id: string; email: string; name: string; avatar_url: string | null;
      date_of_birth: string | null; gender: string | null; height_cm: number | null;
      weight_kg: number | null; experience_level: string | null; units: string;
      rest_timer_secs: number; injury_notes: string | null; drive_enabled: number;
      last_synced_at: string | null; created_at: string; updated_at: string;
    }>('SELECT * FROM users WHERE id = ?', [userId]);

    if (!row) return null;

    const goals = await db.getAllAsync<{ goal: FitnessGoal }>('SELECT goal FROM user_goals WHERE user_id = ?', [userId]);
    const equipment = await db.getAllAsync<{ equipment_id: string }>('SELECT equipment_id FROM user_equipment WHERE user_id = ?', [userId]);

    return {
      id: row.id,
      email: row.email,
      name: row.name,
      avatarUrl: row.avatar_url || undefined,
      dateOfBirth: row.date_of_birth || undefined,
      gender: (row.gender as UserProfile['gender']) || undefined,
      heightCm: row.height_cm || undefined,
      weightKg: row.weight_kg || undefined,
      experienceLevel: (row.experience_level as UserProfile['experienceLevel']) || undefined,
      fitnessGoals: goals.map((g) => g.goal),
      equipmentIds: equipment.map((e) => e.equipment_id),
      injuryNotes: row.injury_notes || undefined,
      units: (row.units as UserProfile['units']) || 'metric',
      restTimerDefault: row.rest_timer_secs,
      driveEnabled: row.drive_enabled === 1,
      lastSyncedAt: row.last_synced_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async updateUser(userId: string, updates: Partial<UserProfile>): Promise<void> {
    const db = await this.getDb();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
    if (updates.avatarUrl !== undefined) { fields.push('avatar_url = ?'); values.push(updates.avatarUrl || null); }
    if (updates.dateOfBirth !== undefined) { fields.push('date_of_birth = ?'); values.push(updates.dateOfBirth || null); }
    if (updates.gender !== undefined) { fields.push('gender = ?'); values.push(updates.gender || null); }
    if (updates.heightCm !== undefined) { fields.push('height_cm = ?'); values.push(updates.heightCm || null); }
    if (updates.weightKg !== undefined) { fields.push('weight_kg = ?'); values.push(updates.weightKg || null); }
    if (updates.experienceLevel !== undefined) { fields.push('experience_level = ?'); values.push(updates.experienceLevel || null); }
    if (updates.units !== undefined) { fields.push('units = ?'); values.push(updates.units); }
    if (updates.restTimerDefault !== undefined) { fields.push('rest_timer_secs = ?'); values.push(updates.restTimerDefault); }
    if (updates.injuryNotes !== undefined) { fields.push('injury_notes = ?'); values.push(updates.injuryNotes || null); }
    if (updates.driveEnabled !== undefined) { fields.push('drive_enabled = ?'); values.push(updates.driveEnabled ? 1 : 0); }
    if (updates.lastSyncedAt !== undefined) { fields.push('last_synced_at = ?'); values.push(updates.lastSyncedAt); }

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(userId);

    if (fields.length > 1) {
      await db.runAsync(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    }

    if (updates.fitnessGoals) {
      await db.runAsync('DELETE FROM user_goals WHERE user_id = ?', [userId]);
      for (const goal of updates.fitnessGoals) {
        await db.runAsync('INSERT INTO user_goals (user_id, goal) VALUES (?, ?)', [userId, goal]);
      }
    }

    if (updates.equipmentIds) {
      await db.runAsync('DELETE FROM user_equipment WHERE user_id = ?', [userId]);
      for (const eqId of updates.equipmentIds) {
        await db.runAsync('INSERT INTO user_equipment (user_id, equipment_id) VALUES (?, ?)', [userId, eqId]);
      }
    }
  }

  async addMeasurement(measurement: BodyMeasurements): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO body_measurements (id, user_id, date, weight_kg, chest_cm, waist_cm, hips_cm,
        bicep_l_cm, bicep_r_cm, thigh_l_cm, thigh_r_cm, calf_l_cm, calf_r_cm, neck_cm, body_fat_pct, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        measurement.id, measurement.userId, measurement.date, measurement.weightKg || null,
        measurement.chestCm || null, measurement.waistCm || null, measurement.hipsCm || null,
        measurement.bicepLCm || null, measurement.bicepRCm || null, measurement.thighLCm || null,
        measurement.thighRCm || null, measurement.calfLCm || null, measurement.calfRCm || null,
        measurement.neckCm || null, measurement.bodyFatPct || null, measurement.notes || null,
        measurement.date,
      ]
    );
  }

  async getMeasurements(userId: string, limit = 50): Promise<BodyMeasurements[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string; user_id: string; date: string; weight_kg: number | null; chest_cm: number | null;
      waist_cm: number | null; hips_cm: number | null; bicep_l_cm: number | null; bicep_r_cm: number | null;
      thigh_l_cm: number | null; thigh_r_cm: number | null; calf_l_cm: number | null; calf_r_cm: number | null;
      neck_cm: number | null; body_fat_pct: number | null; notes: string | null;
    }>(
      'SELECT * FROM body_measurements WHERE user_id = ? ORDER BY date DESC LIMIT ?',
      [userId, limit]
    );
    return rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      date: r.date,
      weightKg: r.weight_kg || undefined,
      chestCm: r.chest_cm || undefined,
      waistCm: r.waist_cm || undefined,
      hipsCm: r.hips_cm || undefined,
      bicepLCm: r.bicep_l_cm || undefined,
      bicepRCm: r.bicep_r_cm || undefined,
      thighLCm: r.thigh_l_cm || undefined,
      thighRCm: r.thigh_r_cm || undefined,
      calfLCm: r.calf_l_cm || undefined,
      calfRCm: r.calf_r_cm || undefined,
      neckCm: r.neck_cm || undefined,
      bodyFatPct: r.body_fat_pct || undefined,
      notes: r.notes || undefined,
    }));
  }
}

export const userRepo = new UserRepository();
