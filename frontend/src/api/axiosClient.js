import axios from 'axios';

/**
 * One shared Axios instance for every backend request.
 * The base URL points to Spring Boot: http://localhost:8080/api
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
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

export default apiClient;
