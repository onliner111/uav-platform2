import { Injectable } from '@nestjs/common';
import type { EventLevelSummary, WorkflowRuleSummary, WorkflowTemplateSummary } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type CountRow = { count: string | number };

type WorkflowTemplateRow = {
  id: string;
  name: string;
  steps: string | number;
  timeout: string;
};

type WorkflowRuleRow = {
  id: string;
  name: string;
  target: string;
  enabled: boolean;
};

type EventLevelRow = {
  id: string;
  name: string;
  severity: string | number;
  timeout: string;
};

type AlarmRow = {
  id: string;
  title: string;
  status: string;
  task_id: string | null;
  drone_id: string | null;
  event_level_id: string;
  workflow_rule_id: string | null;
  severity: string | number;
};

type WorkOrderRow = {
  id: string;
  title: string;
  assignee_name: string;
  status: '待处理' | '处理中' | '已完成';
  alarm_id: string | null;
  event_level_name: string | null;
  event_level_timeout: string | null;
  workflow_template_name: string | null;
  workflow_rule_name: string | null;
};

const severityToLevel = (severity: number) => {
  if (severity <= 1) {
    return '高';
  }
  if (severity === 2) {
    return '中';
  }
  return '低';
};

@Injectable()
export class WorkflowAlarmRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async getWorkflowOverview() {
    const [templates, rules, eventLevels] = await Promise.all([
      this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM workflow_templates'),
      this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM workflow_rules'),
      this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM event_levels'),
    ]);

    return {
      templates: Number(templates.rows[0]?.count ?? 0),
      timeoutRules: Number(rules.rows[0]?.count ?? 0),
      eventLevels: Number(eventLevels.rows[0]?.count ?? 0),
    };
  }

  async listTemplates() {
    const result = await this.databaseService.query<WorkflowTemplateRow>(
      `SELECT id, name, steps, timeout FROM workflow_templates ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => this.mapTemplate(row));
  }

  async findTemplateById(id: string) {
    const result = await this.databaseService.query<WorkflowTemplateRow>(
      `SELECT id, name, steps, timeout FROM workflow_templates WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.mapTemplate(result.rows[0]) : null;
  }

  async findTemplateByName(name: string) {
    const result = await this.databaseService.query<WorkflowTemplateRow>(
      `SELECT id, name, steps, timeout FROM workflow_templates WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0] ? this.mapTemplate(result.rows[0]) : null;
  }

  async createTemplate(dto: { name: string; steps: number; timeout: string }) {
    const id = `wf-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO workflow_templates (id, name, steps, timeout, definition_json, created_at, updated_at)
        VALUES ($1, $2, $3, $4, '{}'::jsonb, NOW(), NOW())
      `,
      [id, dto.name, dto.steps, dto.timeout],
    );
    return this.findTemplateById(id);
  }

  async updateTemplate(id: string, dto: { name?: string; steps?: number; timeout?: string }) {
    const existing = await this.findTemplateById(id);
    await this.databaseService.query(
      `
        UPDATE workflow_templates
        SET name = $2,
            steps = $3,
            timeout = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.steps ?? existing?.steps ?? 0, dto.timeout ?? existing?.timeout ?? '0m'],
    );
    return this.findTemplateById(id);
  }

  async removeTemplate(id: string) {
    const template = await this.findTemplateById(id);
    await this.databaseService.query(`DELETE FROM workflow_templates WHERE id = $1`, [id]);
    return template;
  }

  async listRules() {
    const result = await this.databaseService.query<WorkflowRuleRow>(
      `SELECT id, name, target, enabled FROM workflow_rules ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => this.mapRule(row));
  }

  async findRuleById(id: string) {
    const result = await this.databaseService.query<WorkflowRuleRow>(
      `SELECT id, name, target, enabled FROM workflow_rules WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.mapRule(result.rows[0]) : null;
  }

  async findRuleByName(name: string) {
    const result = await this.databaseService.query<WorkflowRuleRow>(
      `SELECT id, name, target, enabled FROM workflow_rules WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0] ? this.mapRule(result.rows[0]) : null;
  }

  async createRule(dto: { name: string; target: string; enabled: boolean }) {
    const id = `rule-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO workflow_rules (id, name, target, enabled, condition_json, created_at, updated_at)
        VALUES ($1, $2, $3, $4, '{}'::jsonb, NOW(), NOW())
      `,
      [id, dto.name, dto.target, dto.enabled],
    );
    return this.findRuleById(id);
  }

  async updateRule(id: string, dto: { name?: string; target?: string; enabled?: boolean }) {
    const existing = await this.findRuleById(id);
    await this.databaseService.query(
      `
        UPDATE workflow_rules
        SET name = $2,
            target = $3,
            enabled = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.target ?? existing?.target ?? '', dto.enabled ?? existing?.enabled ?? false],
    );
    return this.findRuleById(id);
  }

  async removeRule(id: string) {
    const rule = await this.findRuleById(id);
    await this.databaseService.query(`DELETE FROM workflow_rules WHERE id = $1`, [id]);
    return rule;
  }

  async listEventLevels() {
    const result = await this.databaseService.query<EventLevelRow>(
      `SELECT id, name, severity, timeout FROM event_levels ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => this.mapEventLevel(row));
  }

  async findEventLevelById(id: string) {
    const result = await this.databaseService.query<EventLevelRow>(
      `SELECT id, name, severity, timeout FROM event_levels WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.mapEventLevel(result.rows[0]) : null;
  }

  async findEventLevelByName(name: string) {
    const result = await this.databaseService.query<EventLevelRow>(
      `SELECT id, name, severity, timeout FROM event_levels WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0] ? this.mapEventLevel(result.rows[0]) : null;
  }

  async findEventLevelBySeverity(severity: number) {
    const result = await this.databaseService.query<EventLevelRow>(
      `SELECT id, name, severity, timeout FROM event_levels WHERE severity = $1`,
      [severity],
    );
    return result.rows[0] ? this.mapEventLevel(result.rows[0]) : null;
  }

  async createEventLevel(dto: { name: string; severity: number; timeout: string }) {
    const id = `level-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO event_levels (id, name, severity, timeout, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
      `,
      [id, dto.name, dto.severity, dto.timeout],
    );
    return this.findEventLevelById(id);
  }

  async updateEventLevel(id: string, dto: { name?: string; severity?: number; timeout?: string }) {
    const existing = await this.findEventLevelById(id);
    await this.databaseService.query(
      `
        UPDATE event_levels
        SET name = $2,
            severity = $3,
            timeout = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [
        id,
        dto.name ?? existing?.name ?? '',
        dto.severity ?? existing?.severity ?? 0,
        dto.timeout ?? existing?.timeout ?? '0m',
      ],
    );
    return this.findEventLevelById(id);
  }

  async removeEventLevel(id: string) {
    const eventLevel = await this.findEventLevelById(id);
    await this.databaseService.query(`DELETE FROM event_levels WHERE id = $1`, [id]);
    return eventLevel;
  }

  async countAlarmsBySeverity(severity: number) {
    const result = await this.databaseService.query<CountRow>(
      `
        SELECT COUNT(*)::int AS count
        FROM alarm_events a
        INNER JOIN event_levels el ON el.id = a.event_level_id
        WHERE el.severity = $1
      `,
      [severity],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async countAlarmsByStatus(status: string) {
    const result = await this.databaseService.query<CountRow>(
      `SELECT COUNT(*)::int AS count FROM alarm_events WHERE status = $1`,
      [status],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async countWorkOrders() {
    const result = await this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM work_orders');
    return Number(result.rows[0]?.count ?? 0);
  }

  async listAlarms() {
    const result = await this.databaseService.query<AlarmRow>(
      `
        SELECT a.id, a.title, a.status, a.task_id, a.drone_id, a.event_level_id, a.workflow_rule_id, el.severity
        FROM alarm_events a
        INNER JOIN event_levels el ON el.id = a.event_level_id
        ORDER BY a.raised_at DESC
      `,
    );
    return result.rows.map((row) => this.mapAlarm(row));
  }

  async findAlarmById(id: string) {
    const result = await this.databaseService.query<AlarmRow>(
      `
        SELECT a.id, a.title, a.status, a.task_id, a.drone_id, a.event_level_id, a.workflow_rule_id, el.severity
        FROM alarm_events a
        INNER JOIN event_levels el ON el.id = a.event_level_id
        WHERE a.id = $1
      `,
      [id],
    );
    return result.rows[0] ? this.mapAlarm(result.rows[0]) : null;
  }

  async verifyAlarm(id: string) {
    await this.databaseService.query(
      `
        UPDATE alarm_events
        SET status = '已核实',
            verified_at = NOW(),
            updated_at = NOW()
        WHERE id = $1
      `,
      [id],
    );
    return this.findAlarmById(id);
  }

  async listWorkOrders() {
    const result = await this.databaseService.query<WorkOrderRow>(
      `
        SELECT
          w.id,
          w.title,
          w.assignee_name,
          w.status,
          w.alarm_id,
          el.name AS event_level_name,
          el.timeout AS event_level_timeout,
          wt.name AS workflow_template_name,
          wr.name AS workflow_rule_name
        FROM work_orders w
        LEFT JOIN event_levels el ON el.id = w.event_level_id
        LEFT JOIN workflow_templates wt ON wt.id = w.workflow_template_id
        LEFT JOIN workflow_rules wr ON wr.id = w.workflow_rule_id
        ORDER BY w.created_at DESC
      `,
    );
    return result.rows.map((row) => this.mapWorkOrder(row));
  }

  async findWorkOrderById(id: string) {
    const result = await this.databaseService.query<WorkOrderRow>(
      `
        SELECT
          w.id,
          w.title,
          w.assignee_name,
          w.status,
          w.alarm_id,
          el.name AS event_level_name,
          el.timeout AS event_level_timeout,
          wt.name AS workflow_template_name,
          wr.name AS workflow_rule_name
        FROM work_orders w
        LEFT JOIN event_levels el ON el.id = w.event_level_id
        LEFT JOIN workflow_templates wt ON wt.id = w.workflow_template_id
        LEFT JOIN workflow_rules wr ON wr.id = w.workflow_rule_id
        WHERE w.id = $1
      `,
      [id],
    );
    return result.rows[0] ? this.mapWorkOrder(result.rows[0]) : null;
  }

  async createWorkOrder(input: {
    title: string;
    assignee: string;
    alarmId?: string;
    eventLevelId?: string;
    workflowTemplateId?: string;
    workflowRuleId?: string;
  }) {
    const id = `wo-${randomUUID()}`;

    await this.databaseService.withTransaction(async (client) => {
      await client.query(
        `
          INSERT INTO work_orders (
            id,
            title,
            assignee_name,
            status,
            alarm_id,
            event_level_id,
            workflow_template_id,
            workflow_rule_id,
            completed_at,
            created_at,
            updated_at
          )
          VALUES ($1, $2, $3, '待处理', $4, $5, $6, $7, NULL, NOW(), NOW())
        `,
        [
          id,
          input.title,
          input.assignee,
          input.alarmId ?? null,
          input.eventLevelId ?? null,
          input.workflowTemplateId ?? null,
          input.workflowRuleId ?? null,
        ],
      );

      if (input.alarmId) {
        await client.query(
          `
            UPDATE alarm_events
            SET status = '已升级',
                workflow_rule_id = $2,
                updated_at = NOW()
            WHERE id = $1
          `,
          [input.alarmId, input.workflowRuleId ?? null],
        );
      }
    });

    return this.findWorkOrderById(id);
  }

  async updateWorkOrderStatus(id: string, status: '待处理' | '处理中' | '已完成') {
    await this.databaseService.withTransaction(async (client) => {
      const workOrderResult = await client.query<{ alarm_id: string | null }>(
        `SELECT alarm_id FROM work_orders WHERE id = $1`,
        [id],
      );
      const alarmId = workOrderResult.rows[0]?.alarm_id ?? null;

      await client.query(
        `
          UPDATE work_orders
          SET status = $2::varchar(20),
              completed_at = CASE WHEN $2::varchar(20) = '已完成' THEN NOW() ELSE completed_at END,
              updated_at = NOW()
          WHERE id = $1
        `,
        [id, status],
      );

      if (status === '已完成' && alarmId) {
        await client.query(
          `
            UPDATE alarm_events
            SET status = '已处置',
                closed_at = NOW(),
                updated_at = NOW()
            WHERE id = $1
          `,
          [alarmId],
        );
      }
    });

    return this.findWorkOrderById(id);
  }

  private mapTemplate(row: WorkflowTemplateRow) {
    return {
      id: row.id,
      name: row.name,
      steps: Number(row.steps),
      timeout: row.timeout,
    } satisfies WorkflowTemplateSummary;
  }

  private mapRule(row: WorkflowRuleRow) {
    return {
      id: row.id,
      name: row.name,
      target: row.target,
      enabled: row.enabled,
    } satisfies WorkflowRuleSummary;
  }

  private mapEventLevel(row: EventLevelRow) {
    return {
      id: row.id,
      name: row.name,
      severity: Number(row.severity),
      timeout: row.timeout,
    } satisfies EventLevelSummary;
  }

  private mapAlarm(row: AlarmRow) {
    return {
      id: row.id,
      title: row.title,
      level: severityToLevel(Number(row.severity)),
      status: row.status,
      taskId: row.task_id,
      droneId: row.drone_id,
      eventLevelId: row.event_level_id,
      workflowRuleId: row.workflow_rule_id,
    };
  }

  private mapWorkOrder(row: WorkOrderRow) {
    return {
      id: row.id,
      title: row.title,
      assignee: row.assignee_name,
      status: row.status,
      alarmId: row.alarm_id,
      eventLevelName: row.event_level_name,
      timeout: row.event_level_timeout,
      workflowTemplateName: row.workflow_template_name,
      workflowRuleName: row.workflow_rule_name,
    };
  }
}
