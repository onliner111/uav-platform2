<template>
  <div class="page-grid">
    <DomainPanel
      title="流程规则"
      description="流程模板、工单规则和事件等级已进入可维护阶段，支持新增、编辑、删除与启停控制。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid">
      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>流程模板</h3>
          <button type="button" class="admin-action" @click="resetTemplateForm">新建模板</button>
        </div>
        <form class="crud-form" @submit.prevent="submitTemplate">
          <input v-model="templateForm.name" placeholder="模板名称" />
          <input v-model.number="templateForm.steps" type="number" min="1" placeholder="步骤数" />
          <input v-model="templateForm.timeout" placeholder="时限，例如 15m" />
          <button type="submit" class="admin-submit">
            {{ editingTemplateId ? '保存模板' : '新增模板' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>步骤</th>
              <th>时限</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="template in templates" :key="template.id">
              <td>{{ template.name }}</td>
              <td>{{ template.steps }}</td>
              <td>{{ template.timeout }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditTemplate(template)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeTemplateRow(template.id)">
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>工单规则</h3>
          <button type="button" class="admin-action" @click="resetRuleForm">新建规则</button>
        </div>
        <form class="crud-form crud-form--toggle" @submit.prevent="submitRule">
          <input v-model="ruleForm.name" placeholder="规则名称" />
          <input v-model="ruleForm.target" placeholder="适用目标" />
          <label class="crud-toggle">
            <input v-model="ruleForm.enabled" type="checkbox" />
            <span>启用</span>
          </label>
          <button type="submit" class="admin-submit">
            {{ editingRuleId ? '保存规则' : '新增规则' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>规则</th>
              <th>目标</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="rule in rules" :key="rule.id">
              <td>{{ rule.name }}</td>
              <td>{{ rule.target }}</td>
              <td>{{ rule.enabled ? '启用' : '停用' }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditRule(rule)">编辑</button>
                <button type="button" class="admin-link" @click="toggleRule(rule)">
                  {{ rule.enabled ? '停用' : '启用' }}
                </button>
                <button type="button" class="admin-link admin-link--danger" @click="removeRuleRow(rule.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>事件等级</h3>
          <button type="button" class="admin-action" @click="resetEventLevelForm">新建等级</button>
        </div>
        <form class="crud-form" @submit.prevent="submitEventLevel">
          <input v-model="eventLevelForm.name" placeholder="等级名称" />
          <input v-model.number="eventLevelForm.severity" type="number" min="1" placeholder="优先级" />
          <input v-model="eventLevelForm.timeout" placeholder="响应时限，例如 20m" />
          <button type="submit" class="admin-submit">
            {{ editingEventLevelId ? '保存等级' : '新增等级' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>等级</th>
              <th>优先级</th>
              <th>响应时限</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="eventLevel in eventLevels" :key="eventLevel.id">
              <td>{{ eventLevel.name }}</td>
              <td>{{ eventLevel.severity }}</td>
              <td>{{ eventLevel.timeout }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditEventLevel(eventLevel)">编辑</button>
                <button
                  type="button"
                  class="admin-link admin-link--danger"
                  @click="removeEventLevelRow(eventLevel.id)"
                >
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { EventLevelSummary, WorkflowRuleSummary, WorkflowTemplateSummary } from '@uav/shared';
import DomainPanel from '../../components/DomainPanel.vue';
import {
  createEventLevel,
  createWorkflowRule,
  createWorkflowTemplate,
  deleteEventLevel,
  deleteWorkflowRule,
  deleteWorkflowTemplate,
  fetchEventLevels,
  fetchWorkflowRules,
  fetchWorkflowTemplates,
  updateEventLevel,
  updateWorkflowRule,
  updateWorkflowTemplate,
} from '../../services/api';

const templates = ref<WorkflowTemplateSummary[]>([]);
const rules = ref<WorkflowRuleSummary[]>([]);
const eventLevels = ref<EventLevelSummary[]>([]);
const feedback = ref('');

const editingTemplateId = ref<string | null>(null);
const editingRuleId = ref<string | null>(null);
const editingEventLevelId = ref<string | null>(null);

const templateForm = reactive<Omit<WorkflowTemplateSummary, 'id'>>({
  name: '',
  steps: 1,
  timeout: '15m',
});

const ruleForm = reactive<Omit<WorkflowRuleSummary, 'id'>>({
  name: '',
  target: '',
  enabled: true,
});

const eventLevelForm = reactive<Omit<EventLevelSummary, 'id'>>({
  name: '',
  severity: 1,
  timeout: '15m',
});

const summaryItems = computed(() => [
  { label: '流程模板', value: `${templates.value.length} 套`, hint: '模板步骤与时限可直接维护' },
  { label: '工单规则', value: `${rules.value.filter((item) => item.enabled).length} 条`, hint: '规则支持启停控制' },
  { label: '事件等级', value: `${eventLevels.value.length} 级`, hint: '等级与时限已进入可维护状态' },
]);

async function loadData() {
  const [templatesData, rulesData, eventLevelsData] = await Promise.all([
    fetchWorkflowTemplates(),
    fetchWorkflowRules(),
    fetchEventLevels(),
  ]);
  templates.value = templatesData;
  rules.value = rulesData;
  eventLevels.value = eventLevelsData;
}

function resetTemplateForm() {
  editingTemplateId.value = null;
  Object.assign(templateForm, { name: '', steps: 1, timeout: '15m' });
}

function resetRuleForm() {
  editingRuleId.value = null;
  Object.assign(ruleForm, { name: '', target: '', enabled: true });
}

function resetEventLevelForm() {
  editingEventLevelId.value = null;
  Object.assign(eventLevelForm, { name: '', severity: 1, timeout: '15m' });
}

function startEditTemplate(item: WorkflowTemplateSummary) {
  editingTemplateId.value = item.id;
  Object.assign(templateForm, item);
}

function startEditRule(item: WorkflowRuleSummary) {
  editingRuleId.value = item.id;
  Object.assign(ruleForm, item);
}

function startEditEventLevel(item: EventLevelSummary) {
  editingEventLevelId.value = item.id;
  Object.assign(eventLevelForm, item);
}

async function submitTemplate() {
  if (editingTemplateId.value) {
    await updateWorkflowTemplate(editingTemplateId.value, { ...templateForm });
    feedback.value = '流程模板已更新。';
  } else {
    await createWorkflowTemplate({ ...templateForm });
    feedback.value = '流程模板已创建。';
  }
  resetTemplateForm();
  await loadData();
}

async function submitRule() {
  if (editingRuleId.value) {
    await updateWorkflowRule(editingRuleId.value, { ...ruleForm });
    feedback.value = '工单规则已更新。';
  } else {
    await createWorkflowRule({ ...ruleForm });
    feedback.value = '工单规则已创建。';
  }
  resetRuleForm();
  await loadData();
}

async function submitEventLevel() {
  if (editingEventLevelId.value) {
    await updateEventLevel(editingEventLevelId.value, { ...eventLevelForm });
    feedback.value = '事件等级已更新。';
  } else {
    await createEventLevel({ ...eventLevelForm });
    feedback.value = '事件等级已创建。';
  }
  resetEventLevelForm();
  await loadData();
}

async function toggleRule(item: WorkflowRuleSummary) {
  await updateWorkflowRule(item.id, { name: item.name, target: item.target, enabled: !item.enabled });
  feedback.value = `工单规则已${item.enabled ? '停用' : '启用'}。`;
  await loadData();
}

async function removeTemplateRow(id: string) {
  if (!window.confirm('确认删除该流程模板吗？')) {
    return;
  }
  await deleteWorkflowTemplate(id);
  feedback.value = '流程模板已删除。';
  await loadData();
}

async function removeRuleRow(id: string) {
  if (!window.confirm('确认删除该工单规则吗？')) {
    return;
  }
  await deleteWorkflowRule(id);
  feedback.value = '工单规则已删除。';
  await loadData();
}

async function removeEventLevelRow(id: string) {
  if (!window.confirm('确认删除该事件等级吗？')) {
    return;
  }
  await deleteEventLevel(id);
  feedback.value = '事件等级已删除。';
  await loadData();
}

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.admin-card--form {
  display: grid;
  gap: 18px;
}

.admin-card__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.crud-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) 120px;
  gap: 12px;
}

.crud-form--toggle {
  grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(0, 1fr) 120px;
}

.crud-form input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #dbe4f2;
  border-radius: 12px;
  background: #f9fbff;
}

.crud-toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #dbe4f2;
  border-radius: 12px;
  background: #f9fbff;
}

.admin-action,
.admin-submit,
.admin-link {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.admin-action,
.admin-submit {
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2561ef, #49b2ff);
  color: #fff;
}

.admin-actions-cell {
  white-space: nowrap;
}

.admin-link {
  color: #2561ef;
}

.admin-link--danger {
  color: #d33d58;
  margin-left: 8px;
}

.crud-feedback {
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: #edf4ff;
  color: #2a58d4;
}

@media (max-width: 1280px) {
  .crud-form,
  .crud-form--toggle {
    grid-template-columns: 1fr;
  }
}
</style>
