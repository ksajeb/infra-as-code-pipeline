import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('foodie_token'));

  useEffect(() => {
    if (!localStorage.getItem('foodie_token')) return;
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('foodie_token'))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (mode, body) => {
	const endpoint = mode === 'signup' ? 'register' : 'login';

    const { data } = await api.post(`/auth/${endpoint}`, body);

    localStorage.setItem('foodie_token', data.token);
    setUser(data.user);
    return data.user;
  };
  const logout = () => {
    localStorage.removeItem('foodie_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, setUser, loading, authenticate, logout }}>{children}</AuthContext.Provider>;
}
