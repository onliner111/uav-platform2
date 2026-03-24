import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { EventLevelSummary, WorkflowRuleSummary, WorkflowTemplateSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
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
  constructor(private readonly appStoreService: AppStoreService) {}

  private ensureUniqueName<T extends { id: string; name: string }>(items: T[], name: string, entity: string, existingId?: string) {
    const normalized = name.trim().toLowerCase();
    if (items.some((item) => item.id !== existingId && item.name.trim().toLowerCase() === normalized)) {
      throw new ConflictException(`${entity} ${name} already exists`);
    }
  }

  async resolveAlarmEscalation(alarm: { title: string; level: string }) {
    const state = await this.appStoreService.read();
    const expectedTargetsByLevel: Record<string, string[]> = {
      高: ['高等级告警', '高'],
      中: ['中等级告警', '中'],
      低: ['低等级告警', '低'],
    };
    const matchingRule = state.workflowRules.find(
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
    const eventLevel =
      state.eventLevels.find((item) => item.severity === severityByLevel[alarm.level]) ?? state.eventLevels[0];
    if (!eventLevel) {
      throw new ConflictException('No event level is configured for alarm escalation');
    }

    const template =
      state.workflowTemplates.find((item) => item.name.includes(alarm.level) || item.name.includes('告警')) ??
      state.workflowTemplates[0];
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
    const state = await this.appStoreService.read();
    return {
      templates: state.workflowTemplates.length,
      timeoutRules: state.workflowRules.length,
      eventLevels: state.eventLevels.length,
    };
  }

  async getTemplates() {
    return (await this.appStoreService.read()).workflowTemplates;
  }

  async createTemplate(dto: CreateWorkflowTemplateDto) {
    const state = await this.appStoreService.read();
    this.ensureUniqueName(state.workflowTemplates, dto.name, 'Workflow template');
    const template: WorkflowTemplateSummary = { id: `wf-${Date.now()}`, ...dto };
    state.workflowTemplates.unshift(template);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建流程模板 ${template.name}`);
    return template;
  }

  async updateTemplate(id: string, dto: UpdateWorkflowTemplateDto) {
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
    return (await this.appStoreService.read()).workflowRules;
  }

  async createRule(dto: CreateWorkflowRuleDto) {
    const state = await this.appStoreService.read();
    this.ensureUniqueName(state.workflowRules, dto.name, 'Workflow rule');
    const rule: WorkflowRuleSummary = { id: `rule-${Date.now()}`, ...dto };
    state.workflowRules.unshift(rule);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建工单规则 ${rule.name}`);
    return rule;
  }

  async updateRule(id: string, dto: UpdateWorkflowRuleDto) {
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
    return (await this.appStoreService.read()).eventLevels;
  }

  async createEventLevel(dto: CreateEventLevelDto) {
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
