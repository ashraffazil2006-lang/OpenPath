import apiClient from './axiosClient';

/**
 * Calls POST /api/auth/register
 */
export async function registerUser(requestBody) {
  const response = await apiClient.post('/auth/register', requestBody);
  return response.data;
}

/**
 * Calls POST /api/auth/login
 */
export async function loginUser(requestBody) {
  const response = await apiClient.post('/auth/login', requestBody);
  return response.data;
}

/**
 * Calls GET /api/auth/me (JWT is attached automatically by axiosClient)
 */
export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}
