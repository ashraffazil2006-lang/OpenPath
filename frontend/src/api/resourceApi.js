import apiClient from './axiosClient';

export async function searchApprovedResources(params = {}) {
  const response = await apiClient.get('/resources', { params });
  return response.data;
}

export async function getRecommendations() {
  const response = await apiClient.get('/resources/recommendations');
  return response.data;
}

export async function getResourceDetail(id) {
  const response = await apiClient.get(`/resources/${id}`);
  return response.data;
}

export async function submitResource(payload) {
  const response = await apiClient.post('/resources', payload);
  return response.data;
}

export async function updateAndResubmitResource(id, payload) {
  const response = await apiClient.put(`/resources/${id}`, payload);
  return response.data;
}

export async function getMySubmissions() {
  const response = await apiClient.get('/resources/mine');
  return response.data;
}

export async function addBookmark(resourceId) {
  const response = await apiClient.post(`/resources/${resourceId}/bookmarks`);
  return response.data;
}

export async function removeBookmark(resourceId) {
  const response = await apiClient.delete(`/resources/${resourceId}/bookmarks`);
  return response.data;
}

export async function getMyBookmarks() {
  const response = await apiClient.get('/bookmarks');
  return response.data;
}

export async function getResourceRatings(resourceId) {
  const response = await apiClient.get(`/resources/${resourceId}/ratings`);
  return response.data;
}

export async function rateResource(resourceId, payload) {
  const response = await apiClient.post(`/resources/${resourceId}/ratings`, payload);
  return response.data;
}

export async function getContributorRatings() {
  const response = await apiClient.get('/contributor/ratings');
  return response.data;
}

export async function getPreferences() {
  const response = await apiClient.get('/preferences');
  return response.data;
}

export async function updatePreferences(payload) {
  const response = await apiClient.put('/preferences', payload);
  return response.data;
}

export async function getNotifications() {
  const response = await apiClient.get('/notifications');
  return response.data;
}

export async function getUnreadNotificationCount() {
  const response = await apiClient.get('/notifications/unread-count');
  return response.data;
}

export async function markNotificationRead(id) {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data;
}

export async function markAllNotificationsRead() {
  const response = await apiClient.patch('/notifications/read-all');
  return response.data;
}
