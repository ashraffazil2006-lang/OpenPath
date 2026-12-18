import axios from 'axios';

/**
 * Normalizes VITE_API_BASE_URL so both "https://backend.up.railway.app"
 * and "https://backend.up.railway.app/api" resolve cleanly to ".../api".
 */
function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').trim();
  const withoutTrailingSlash = raw.replace(/\/+$/, '');
  return withoutTrailingSlash.endsWith('/api')
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/api`;
}

/**
 * One shared Axios instance for every backend request.
 * In local dev it defaults to http://localhost:8080/api.
 */
const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

/**
 * Before every request, attach the saved JWT to the Authorization header.
 * Spring Boot's JwtAuthenticationFilter reads this header.
 */
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('openpath_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * If a protected endpoint rejects an expired/invalid JWT (401), notify
 * AuthContext so the user session clears cleanly and redirects to /login.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isCredentialAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isCredentialAttempt && localStorage.getItem('openpath_token')) {
      window.dispatchEvent(new Event('openpath:session-expired'));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
