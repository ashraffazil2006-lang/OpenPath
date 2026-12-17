import apiClient from './axiosClient';

export async function askAiCompanion(payload) {
  const response = await apiClient.post('/ai/ask', payload);
  return response.data;
}

export async function getPersonalNotes(resourceId) {
  const params = resourceId ? { resourceId } : {};
  const response = await apiClient.get('/notes', { params });
  return response.data;
}

export async function savePersonalNote(payload) {
  const response = await apiClient.post('/notes', payload);
  return response.data;
}

export async function deletePersonalNote(id) {
  const response = await apiClient.delete(`/notes/${id}`);
  return response.data;
}
