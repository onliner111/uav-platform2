import { getJson } from '@uav/api-client';
import type {
  AlgorithmRunSummary,
  AlgorithmSummary,
  AirportSummary,
  AuditLogSummary,
  DepartmentSummary,
  DroneSummary,
  EventLevelSummary,
  FlightTaskSummary,
  NavigationItem,
  PayloadSummary,
  PilotSummary,
  RoleSummary,
  RouteSummary,
  SessionPayload,
  UserSummary,
  WorkflowRuleSummary,
  WorkflowTemplateSummary,
} from '@uav/shared';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function patchJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function deleteJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function login(form: { username: string; password: string; captcha: string }) {
  return postJson<SessionPayload>('/auth/login', form);
}

export async function logout() {
  return postJson<{ success: boolean }>('/auth/logout', {});
}

export async function fetchSession() {
  return getJson<SessionPayload>('/auth/session');
}

export async function fetchMenus() {
  return getJson<NavigationItem[]>('/rbac/menus');
}

export async function fetchRoles() {
  return getJson<RoleSummary[]>('/rbac/roles');
}

export async function createRole(payload: Omit<RoleSummary, 'id'>) {
  return postJson<RoleSummary>('/rbac/roles', payload);
}

export async function updateRole(id: string, payload: Omit<RoleSummary, 'id'>) {
  return patchJson<RoleSummary>(`/rbac/roles/${id}`, payload);
}

export async function deleteRole(id: string) {
  return deleteJson<RoleSummary>(`/rbac/roles/${id}`);
}

export async function fetchDepartments() {
  return getJson<DepartmentSummary[]>('/org-admin/departments');
}

export async function createDepartment(payload: Omit<DepartmentSummary, 'id'>) {
  return postJson<DepartmentSummary>('/org-admin/departments', payload);
}

export async function updateDepartment(id: string, payload: Omit<DepartmentSummary, 'id'>) {
  return patchJson<DepartmentSummary>(`/org-admin/departments/${id}`, payload);
}

export async function deleteDepartment(id: string) {
  return deleteJson<DepartmentSummary>(`/org-admin/departments/${id}`);
}

export async function fetchUsers() {
  return getJson<UserSummary[]>('/org-admin/users');
}

export async function createUser(payload: Omit<UserSummary, 'id'>) {
  return postJson<UserSummary>('/org-admin/users', payload);
}

export async function updateUser(id: string, payload: Omit<UserSummary, 'id'>) {
  return patchJson<UserSummary>(`/org-admin/users/${id}`, payload);
}

export async function deleteUser(id: string) {
  return deleteJson<UserSummary>(`/org-admin/users/${id}`);
}

export async function fetchLoginLogs() {
  return getJson<AuditLogSummary[]>('/audit/login-logs');
}

export async function fetchOperationLogs() {
  return getJson<AuditLogSummary[]>('/audit/operation-logs');
}

export async function fetchConfigs() {
  return getJson<Array<{ key: string; value: string }>>('/org-admin/configs');
}

export async function fetchPosts() {
  return getJson<Array<{ id: string; name: string; department: string }>>('/org-admin/posts');
}

export async function fetchUserGroups() {
  return getJson<Array<{ id: string; name: string; memberCount: number }>>('/org-admin/user-groups');
}

export async function fetchDictionaries() {
  return getJson<Array<{ id: string; name: string; items: number }>>('/org-admin/dictionaries');
}

export async function fetchDrones() {
  return getJson<DroneSummary[]>('/resources/drones');
}

export async function createDrone(payload: Omit<DroneSummary, 'id'>) {
  return postJson<DroneSummary>('/resources/drones', payload);
}

export async function updateDrone(id: string, payload: Omit<DroneSummary, 'id'>) {
  return patchJson<DroneSummary>(`/resources/drones/${id}`, payload);
}

export async function deleteDrone(id: string) {
  return deleteJson<DroneSummary>(`/resources/drones/${id}`);
}

export async function fetchAirports() {
  return getJson<AirportSummary[]>('/resources/airports');
}

export async function createAirport(payload: Omit<AirportSummary, 'id'>) {
  return postJson<AirportSummary>('/resources/airports', payload);
}

export async function updateAirport(id: string, payload: Omit<AirportSummary, 'id'>) {
  return patchJson<AirportSummary>(`/resources/airports/${id}`, payload);
}

export async function deleteAirport(id: string) {
  return deleteJson<AirportSummary>(`/resources/airports/${id}`);
}

export async function fetchPayloads() {
  return getJson<PayloadSummary[]>('/resources/payloads');
}

export async function createPayload(payload: Omit<PayloadSummary, 'id'>) {
  return postJson<PayloadSummary>('/resources/payloads', payload);
}

export async function updatePayload(id: string, payload: Omit<PayloadSummary, 'id'>) {
  return patchJson<PayloadSummary>(`/resources/payloads/${id}`, payload);
}

export async function deletePayload(id: string) {
  return deleteJson<PayloadSummary>(`/resources/payloads/${id}`);
}

export async function fetchPilots() {
  return getJson<PilotSummary[]>('/resources/pilots');
}

export async function createPilot(payload: Omit<PilotSummary, 'id'>) {
  return postJson<PilotSummary>('/resources/pilots', payload);
}

export async function updatePilot(id: string, payload: Omit<PilotSummary, 'id'>) {
  return patchJson<PilotSummary>(`/resources/pilots/${id}`, payload);
}

export async function deletePilot(id: string) {
  return deleteJson<PilotSummary>(`/resources/pilots/${id}`);
}

export async function fetchFlightTasks() {
  return getJson<FlightTaskSummary[]>('/flight-tasks');
}

export async function createFlightTask(payload: Omit<FlightTaskSummary, 'id'>) {
  return postJson<FlightTaskSummary>('/flight-tasks', payload);
}

export async function updateFlightTask(id: string, payload: Omit<FlightTaskSummary, 'id'>) {
  return patchJson<FlightTaskSummary>(`/flight-tasks/${id}`, payload);
}

export async function updateFlightTaskStatus(id: string, status: FlightTaskSummary['status']) {
  return patchJson<FlightTaskSummary>(`/flight-tasks/${id}/status`, { status });
}

export async function deleteFlightTask(id: string) {
  return deleteJson<FlightTaskSummary>(`/flight-tasks/${id}`);
}

export async function fetchRoutes() {
  return getJson<RouteSummary[]>('/routes');
}

export async function createRoute(payload: Omit<RouteSummary, 'id'>) {
  return postJson<RouteSummary>('/routes', payload);
}

export async function updateRoute(id: string, payload: Omit<RouteSummary, 'id'>) {
  return patchJson<RouteSummary>(`/routes/${id}`, payload);
}

export async function deleteRoute(id: string) {
  return deleteJson<RouteSummary>(`/routes/${id}`);
}

export async function fetchFlightRecords() {
  return getJson<Array<{ id: string; task: string; duration: string; alerts: number }>>('/flight-tasks/records');
}

export async function fetchFlightMedia() {
  return getJson<Array<{ id: string; name: string; type: string; count: number }>>('/flight-tasks/media');
}

export async function fetchAlarms() {
  return getJson<Array<{ id: string; title: string; level: string; status: string }>>('/alarms');
}

export async function fetchWorkOrders() {
  return getJson<Array<{ id: string; title: string; assignee: string; status: string }>>('/work-orders');
}

export async function verifyAlarm(id: string) {
  return patchJson<{ id: string; title: string; level: string; status: string }>(`/alarms/${id}/verify`, {});
}

export async function escalateAlarm(id: string, assignee: string) {
  return patchJson<{ alarm: { id: string; title: string; level: string; status: string } }>(
    `/alarms/${id}/escalate`,
    { assignee },
  );
}

export async function updateWorkOrderStatus(id: string, status: '待处理' | '处理中' | '已完成') {
  return patchJson<{ id: string; title: string; assignee: string; status: string }>(`/work-orders/${id}/status`, {
    status,
  });
}

export async function fetchWorkflowTemplates() {
  return getJson<WorkflowTemplateSummary[]>('/workflow/templates');
}

export async function fetchWorkflowRules() {
  return getJson<WorkflowRuleSummary[]>('/workflow/rules');
}

export async function createWorkflowTemplate(payload: Omit<WorkflowTemplateSummary, 'id'>) {
  return postJson<WorkflowTemplateSummary>('/workflow/templates', payload);
}

export async function updateWorkflowTemplate(id: string, payload: Omit<WorkflowTemplateSummary, 'id'>) {
  return patchJson<WorkflowTemplateSummary>(`/workflow/templates/${id}`, payload);
}

export async function deleteWorkflowTemplate(id: string) {
  return deleteJson<WorkflowTemplateSummary>(`/workflow/templates/${id}`);
}

export async function createWorkflowRule(payload: Omit<WorkflowRuleSummary, 'id'>) {
  return postJson<WorkflowRuleSummary>('/workflow/rules', payload);
}

export async function updateWorkflowRule(id: string, payload: Omit<WorkflowRuleSummary, 'id'>) {
  return patchJson<WorkflowRuleSummary>(`/workflow/rules/${id}`, payload);
}

export async function deleteWorkflowRule(id: string) {
  return deleteJson<WorkflowRuleSummary>(`/workflow/rules/${id}`);
}

export async function fetchEventLevels() {
  return getJson<EventLevelSummary[]>('/workflow/event-levels');
}

export async function createEventLevel(payload: Omit<EventLevelSummary, 'id'>) {
  return postJson<EventLevelSummary>('/workflow/event-levels', payload);
}

export async function updateEventLevel(id: string, payload: Omit<EventLevelSummary, 'id'>) {
  return patchJson<EventLevelSummary>(`/workflow/event-levels/${id}`, payload);
}

export async function deleteEventLevel(id: string) {
  return deleteJson<EventLevelSummary>(`/workflow/event-levels/${id}`);
}

export async function fetchAlgorithms() {
  return getJson<AlgorithmSummary[]>('/algorithms');
}

export async function createAlgorithm(payload: Omit<AlgorithmSummary, 'id'>) {
  return postJson<AlgorithmSummary>('/algorithms', payload);
}

export async function updateAlgorithm(id: string, payload: Omit<AlgorithmSummary, 'id'>) {
  return patchJson<AlgorithmSummary>(`/algorithms/${id}`, payload);
}

export async function deleteAlgorithm(id: string) {
  return deleteJson<AlgorithmSummary>(`/algorithms/${id}`);
}

export async function fetchAlgorithmRuns() {
  return getJson<AlgorithmRunSummary[]>('/algorithms/runs');
}

export async function createAlgorithmRun(payload: Omit<AlgorithmRunSummary, 'id'>) {
  return postJson<AlgorithmRunSummary>('/algorithms/runs', payload);
}

export async function updateAlgorithmRun(id: string, payload: Omit<AlgorithmRunSummary, 'id'>) {
  return patchJson<AlgorithmRunSummary>(`/algorithms/runs/${id}`, payload);
}

export async function updateAlgorithmRunStatus(id: string, status: AlgorithmRunSummary['status']) {
  return patchJson<AlgorithmRunSummary>(`/algorithms/runs/${id}/status`, { status });
}

export async function deleteAlgorithmRun(id: string) {
  return deleteJson<AlgorithmRunSummary>(`/algorithms/runs/${id}`);
}
