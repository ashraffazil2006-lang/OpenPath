import apiClient from './axiosClient';

export async function getStudyGoals() {
  const response = await apiClient.get('/study-planner/goals');
  return response.data;
}

export async function createStudyGoal(payload) {
  const response = await apiClient.post('/study-planner/goals', payload);
  return response.data;
}

export async function updateStudyGoal(id, payload) {
  const response = await apiClient.put(`/study-planner/goals/${id}`, payload);
  return response.data;
}

export async function deleteStudyGoal(id) {
  const response = await apiClient.delete(`/study-planner/goals/${id}`);
  return response.data;
}

export async function getStudyTasks(params = {}) {
  const response = await apiClient.get('/study-planner/tasks', { params });
  return response.data;
}

export async function createStudyTask(payload) {
  const response = await apiClient.post('/study-planner/tasks', payload);
  return response.data;
}

export async function updateStudyTask(id, payload) {
  const response = await apiClient.put(`/study-planner/tasks/${id}`, payload);
  return response.data;
}

export async function updateTaskStatus(id, status) {
  const response = await apiClient.patch(`/study-planner/tasks/${id}/status`, { status });
  return response.data;
}

export async function rescheduleTask(id, scheduledDate) {
  const response = await apiClient.patch(`/study-planner/tasks/${id}/reschedule`, { scheduledDate });
  return response.data;
}

export async function deleteStudyTask(id) {
  const response = await apiClient.delete(`/study-planner/tasks/${id}`);
  return response.data;
}

export async function recordStudySession(payload) {
  const response = await apiClient.post('/study-planner/sessions', payload);
  return response.data;
}

export async function getStudySessions() {
  const response = await apiClient.get('/study-planner/sessions');
  return response.data;
}

export async function getLearnerDashboardAnalytics() {
  const response = await apiClient.get('/study-planner/analytics');
  return response.data;
}
