import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('pulseops_token')));

  // On first load, restore the session if a token is saved.
  useEffect(() => {
    if (!localStorage.getItem('pulseops_token')) return;
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('pulseops_token'))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, payload) => {
    const res = await api.post(path, payload);
    localStorage.setItem('pulseops_token', res.data.token);
    setUser(res.data.user);
  };

  const logout = () => {
    localStorage.removeItem('pulseops_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login: (p) => authenticate('/auth/login', p),
        register: (p) => authenticate('/auth/register', p),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
