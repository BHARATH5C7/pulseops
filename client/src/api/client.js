import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

// Attach the saved token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pulseops_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired token sends the person back to the sign-in page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const onAuthRoute = err.config?.url?.startsWith('/auth/');
    if (err.response?.status === 401 && !onAuthRoute) {
      localStorage.removeItem('pulseops_token');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

// Turns any API failure into one readable sentence.
export function errorMessage(err) {
  const data = err.response?.data;
  if (data?.details?.length) return data.details.map((d) => d.message).join('. ');
  return data?.message || (err.request ? 'Cannot reach the server. Check that the API is running.' : 'Something went wrong.');
}

export default api;
