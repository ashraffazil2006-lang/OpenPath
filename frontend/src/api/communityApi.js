import apiClient from './axiosClient';

export async function searchExperiences(params = {}) {
  const response = await apiClient.get('/community/experiences', { params });
  return response.data;
}

export async function shareExperience(payload) {
  const response = await apiClient.post('/community/experiences', payload);
  return response.data;
}

export async function toggleHelpfulExperience(id) {
  const response = await apiClient.post(`/community/experiences/${id}/helpful`);
  return response.data;
}

export async function toggleBookmarkExperience(id) {
  const response = await apiClient.post(`/community/experiences/${id}/bookmark`);
  return response.data;
}

export async function adoptStudyPlan(id, payload) {
  const response = await apiClient.post(`/community/experiences/${id}/adopt`, payload);
  return response.data;
}

export async function submitContentReport(payload) {
  const response = await apiClient.post('/reports', payload);
  return response.data;
}
