import { getUserDb, Database } from './database';
import { EnrolledPlan } from '@/types';

export class PlanRepository {
  private db: Database | null = null;

  private async getDb(): Promise<Database> {
    if (!this.db) this.db = await getUserDb();
    return this.db;
  }

  async enroll(plan: EnrolledPlan): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO enrolled_plans (id, user_id, plan_id, plan_name, plan_type, started_at,
        target_end_at, current_week, current_day, status, custom_plan_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        plan.id, plan.userId, plan.planId, plan.planName, plan.planType,
        plan.startedAt, plan.targetEndAt || null, plan.currentWeek, plan.currentDay,
        plan.status, plan.customPlanJson || null, plan.startedAt, plan.startedAt,
      ]
    );
  }

  async getEnrolled(userId: string): Promise<EnrolledPlan[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string; user_id: string; plan_id: string; plan_name: string; plan_type: string;
      started_at: string; target_end_at: string | null; current_week: number;
      current_day: number; status: string; custom_plan_json: string | null;
    }>(
      'SELECT * FROM enrolled_plans WHERE user_id = ? ORDER BY started_at DESC',
      [userId]
    );
    return rows.map((r) => ({
      id: r.id, userId: r.user_id, planId: r.plan_id, planName: r.plan_name,
      planType: r.plan_type as EnrolledPlan['planType'],
      startedAt: r.started_at, targetEndAt: r.target_end_at || undefined,
      currentWeek: r.current_week, currentDay: r.current_day,
      status: r.status as EnrolledPlan['status'],
      customPlanJson: r.custom_plan_json || undefined,
      progress: 0,
    }));
  }

  async updateProgress(planId: string, updates: Partial<EnrolledPlan>): Promise<void> {
    const db = await this.getDb();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.currentWeek !== undefined) { fields.push('current_week = ?'); values.push(updates.currentWeek); }
    if (updates.currentDay !== undefined) { fields.push('current_day = ?'); values.push(updates.currentDay); }
    if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(planId);

    if (fields.length > 1) {
      await db.runAsync(`UPDATE enrolled_plans SET ${fields.join(', ')} WHERE id = ?`, values);
    }
  }
}

export const planRepo = new PlanRepository();
