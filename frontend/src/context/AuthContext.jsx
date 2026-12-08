import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('kalakosh_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [artisanProfile, setArtisanProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('kalakosh_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setArtisanProfile(res.data.data.artisanProfile || null);
      localStorage.setItem('kalakosh_user', JSON.stringify(res.data.data.user));
    } catch {
      localStorage.removeItem('kalakosh_token');
      localStorage.removeItem('kalakosh_user');
      setUser(null);
      setArtisanProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedUser } = res.data.data;
    localStorage.setItem('kalakosh_token', token);
    localStorage.setItem('kalakosh_user', JSON.stringify(loggedUser));
    setUser(loggedUser);
    await fetchMe();
    return loggedUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token, user: newUser } = res.data.data;
    localStorage.setItem('kalakosh_token', token);
    localStorage.setItem('kalakosh_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('kalakosh_token');
    localStorage.removeItem('kalakosh_user');
    setUser(null);
    setArtisanProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, artisanProfile, setArtisanProfile, loading, login, register, logout, refreshUser: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);