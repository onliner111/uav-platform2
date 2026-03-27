import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { EventLevelSummary, WorkflowRuleSummary, WorkflowTemplateSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { WorkflowAlarmRepository } from '../../database/repositories/workflow-alarm.repository';
import type {
  CreateEventLevelDto,
  CreateWorkflowRuleDto,
  CreateWorkflowTemplateDto,
  UpdateEventLevelDto,
  UpdateWorkflowRuleDto,
  UpdateWorkflowTemplateDto,
} from './dto/workflow.dto';

@Injectable()
export class WorkflowService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly workflowAlarmRepository: WorkflowAlarmRepository,
  ) {}

  private ensureUniqueName<T extends { id: string; name: string }>(items: T[], name: string, entity: string, existingId?: string) {
    const normalized = name.trim().toLowerCase();
    if (items.some((item) => item.id !== existingId && item.name.trim().toLowerCase() === normalized)) {
      throw new ConflictException(`${entity} ${name} already exists`);
    }
  }

  async resolveAlarmEscalation(alarm: { title: string; level: string }) {
    const [workflowRules, eventLevels, workflowTemplates] = this.databaseService.isPostgresEnabled()
      ? await Promise.all([
          this.workflowAlarmRepository.listRules(),
          this.workflowAlarmRepository.listEventLevels(),
          this.workflowAlarmRepository.listTemplates(),
        ])
      : await (async () => {
          const state = await this.appStoreService.read();
          return [state.workflowRules, state.eventLevels, state.workflowTemplates] as const;
        })();

    const expectedTargetsByLevel: Record<string, string[]> = {
      高: ['高等级告警', '高'],
      中: ['中等级告警', '中'],
      低: ['低等级告警', '低'],
    };
    const matchingRule = workflowRules.find(
      (item) =>
        item.enabled &&
        ((expectedTargetsByLevel[alarm.level]?.some((target) => item.target.includes(target)) ?? false) ||
          alarm.title.includes(item.target)),
    );
    if (!matchingRule) {
      throw new ConflictException(`No enabled workflow rule matches alarm level ${alarm.level}`);
    }

    const severityByLevel: Record<string, number> = {
      高: 1,
      中: 2,
      低: 3,
    };
    const eventLevel = eventLevels.find((item) => item.severity === severityByLevel[alarm.level]) ?? eventLevels[0];
    if (!eventLevel) {
      throw new ConflictException('No event level is configured for alarm escalation');
    }

    const template = workflowTemplates.find((item) => item.name.includes(alarm.level) || item.name.includes('告警')) ?? workflowTemplates[0];
    if (!template) {
      throw new ConflictException('No workflow template is configured for alarm escalation');
    }

    return {
      rule: matchingRule,
      eventLevel,
      template,
    };
  }

  async getOverview() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.workflowAlarmRepository.getWorkflowOverview();
    }

    const state = await this.appStoreService.read();
    return {
      templates: state.workflowTemplates.length,
      timeoutRules: state.workflowRules.length,
      eventLevels: state.eventLevels.length,
    };
  }

  async getTemplates() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.workflowAlarmRepository.listTemplates();
    }

    return (await this.appStoreService.read()).workflowTemplates;
  }

  async createTemplate(dto: CreateWorkflowTemplateDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.workflowAlarmRepository.findTemplateByName(dto.name);
      if (existing) {
        throw new ConflictException(`Workflow template ${dto.name} already exists`);
      }

      const template = await this.workflowAlarmRepository.createTemplate(dto);
      await this.appStoreService.appendOperationLog('调度管理员', `创建流程模板 ${template?.name ?? dto.name}`);
      return template;
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueName(state.workflowTemplates, dto.name, 'Workflow template');
    const template: WorkflowTemplateSummary = { id: `wf-${Date.now()}`, ...dto };
    state.workflowTemplates.unshift(template);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建流程模板 ${template.name}`);
    return template;
  }

  async updateTemplate(id: string, dto: UpdateWorkflowTemplateDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const template = await this.workflowAlarmRepository.findTemplateById(id);
      if (!template) {
        throw new NotFoundException(`Workflow template ${id} not found`);
      }

      if (dto.name && dto.name !== template.name) {
        const existing = await this.workflowAlarmRepository.findTemplateByName(dto.name);
        if (existing && existing.id !== id) {
          throw new ConflictException(`Workflow template ${dto.name} already exists`);
        }
      }

      const updated = await this.workflowAlarmRepository.updateTemplate(id, dto);
      await this.appStoreService.appendOperationLog('调度管理员', `更新流程模板 ${updated?.name ?? template.name}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const template = state.workflowTemplates.find((item) => item.id === id);
    if (!template) {
      throw new NotFoundException(`Workflow template ${id} not found`);
    }

    if (dto.name && dto.name !== template.name) {
      this.ensureUniqueName(state.workflowTemplates, dto.name, 'Workflow template', id);
    }

    Object.assign(template, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新流程模板 ${template.name}`);
    return template;
  }

  async removeTemplate(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const template = await this.workflowAlarmRepository.findTemplateById(id);
      if (!template) {
        throw new NotFoundException(`Workflow template ${id} not found`);
      }

      const removed = await this.workflowAlarmRepository.removeTemplate(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除流程模板 ${removed?.name ?? template.name}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.workflowTemplates.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Workflow template ${id} not found`);
    }

    const [removed] = state.workflowTemplates.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除流程模板 ${removed.name}`);
    return removed;
  }

  async getRules() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.workflowAlarmRepository.listRules();
    }

    return (await this.appStoreService.read()).workflowRules;
  }

  async createRule(dto: CreateWorkflowRuleDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.workflowAlarmRepository.findRuleByName(dto.name);
      if (existing) {
        throw new ConflictException(`Workflow rule ${dto.name} already exists`);
      }

      const rule = await this.workflowAlarmRepository.createRule(dto);
      await this.appStoreService.appendOperationLog('调度管理员', `创建工单规则 ${rule?.name ?? dto.name}`);
      return rule;
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueName(state.workflowRules, dto.name, 'Workflow rule');
    const rule: WorkflowRuleSummary = { id: `rule-${Date.now()}`, ...dto };
    state.workflowRules.unshift(rule);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建工单规则 ${rule.name}`);
    return rule;
  }

  async updateRule(id: string, dto: UpdateWorkflowRuleDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const rule = await this.workflowAlarmRepository.findRuleById(id);
      if (!rule) {
        throw new NotFoundException(`Workflow rule ${id} not found`);
      }

      if (dto.name && dto.name !== rule.name) {
        const existing = await this.workflowAlarmRepository.findRuleByName(dto.name);
        if (existing && existing.id !== id) {
          throw new ConflictException(`Workflow rule ${dto.name} already exists`);
        }
      }

      const updated = await this.workflowAlarmRepository.updateRule(id, dto);
      await this.appStoreService.appendOperationLog('调度管理员', `更新工单规则 ${updated?.name ?? rule.name}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const rule = state.workflowRules.find((item) => item.id === id);
    if (!rule) {
      throw new NotFoundException(`Workflow rule ${id} not found`);
    }

    if (dto.name && dto.name !== rule.name) {
      this.ensureUniqueName(state.workflowRules, dto.name, 'Workflow rule', id);
    }

    Object.assign(rule, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新工单规则 ${rule.name}`);
    return rule;
  }

  async removeRule(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const rule = await this.workflowAlarmRepository.findRuleById(id);
      if (!rule) {
        throw new NotFoundException(`Workflow rule ${id} not found`);
      }

      const removed = await this.workflowAlarmRepository.removeRule(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除工单规则 ${removed?.name ?? rule.name}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.workflowRules.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Workflow rule ${id} not found`);
    }

    const [removed] = state.workflowRules.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除工单规则 ${removed.name}`);
    return removed;
  }

  async getEventLevels() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.workflowAlarmRepository.listEventLevels();
    }

    return (await this.appStoreService.read()).eventLevels;
  }

  async createEventLevel(dto: CreateEventLevelDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.workflowAlarmRepository.findEventLevelByName(dto.name);
      if (existing) {
        throw new ConflictException(`Event level ${dto.name} already exists`);
      }

      const severityExists = await this.workflowAlarmRepository.findEventLevelBySeverity(dto.severity);
      if (severityExists) {
        throw new ConflictException(`Event severity ${dto.severity} already exists`);
      }

      const eventLevel = await this.workflowAlarmRepository.createEventLevel(dto);
      await this.appStoreService.appendOperationLog('调度管理员', `创建事件等级 ${eventLevel?.name ?? dto.name}`);
      return eventLevel;
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueName(state.eventLevels, dto.name, 'Event level');
    if (state.eventLevels.some((item) => item.severity === dto.severity)) {
      throw new ConflictException(`Event severity ${dto.severity} already exists`);
    }
    const eventLevel: EventLevelSummary = { id: `level-${Date.now()}`, ...dto };
    state.eventLevels.unshift(eventLevel);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建事件等级 ${eventLevel.name}`);
    return eventLevel;
  }

  async updateEventLevel(id: string, dto: UpdateEventLevelDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const eventLevel = await this.workflowAlarmRepository.findEventLevelById(id);
      if (!eventLevel) {
        throw new NotFoundException(`Event level ${id} not found`);
      }

      if (dto.name && dto.name !== eventLevel.name) {
        const existing = await this.workflowAlarmRepository.findEventLevelByName(dto.name);
        if (existing && existing.id !== id) {
          throw new ConflictException(`Event level ${dto.name} already exists`);
        }
      }
      if (dto.severity !== undefined && dto.severity !== eventLevel.severity) {
        const severityExists = await this.workflowAlarmRepository.findEventLevelBySeverity(dto.severity);
        if (severityExists && severityExists.id !== id) {
          throw new ConflictException(`Event severity ${dto.severity} already exists`);
        }
      }

      const updated = await this.workflowAlarmRepository.updateEventLevel(id, dto);
      await this.appStoreService.appendOperationLog('调度管理员', `更新事件等级 ${updated?.name ?? eventLevel.name}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const eventLevel = state.eventLevels.find((item) => item.id === id);
    if (!eventLevel) {
      throw new NotFoundException(`Event level ${id} not found`);
    }

    if (dto.name && dto.name !== eventLevel.name) {
      this.ensureUniqueName(state.eventLevels, dto.name, 'Event level', id);
    }
    if (
      dto.severity !== undefined &&
      dto.severity !== eventLevel.severity &&
      state.eventLevels.some((item) => item.id !== id && item.severity === dto.severity)
    ) {
      throw new ConflictException(`Event severity ${dto.severity} already exists`);
    }

    Object.assign(eventLevel, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新事件等级 ${eventLevel.name}`);
    return eventLevel;
  }

  async removeEventLevel(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const eventLevel = await this.workflowAlarmRepository.findEventLevelById(id);
      if (!eventLevel) {
        throw new NotFoundException(`Event level ${id} not found`);
      }

      const removed = await this.workflowAlarmRepository.removeEventLevel(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除事件等级 ${removed?.name ?? eventLevel.name}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.eventLevels.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Event level ${id} not found`);
    }

    const [removed] = state.eventLevels.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除事件等级 ${removed.name}`);
    return removed;
  }
}
