import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We store the user email in localStorage just for display purposes
    // since the backend doesn't have a /me endpoint right now
    if (token) {
      const storedEmail = localStorage.getItem('userEmail');
      if (storedEmail) {
        setUser({ email: storedEmail });
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const data = await api.auth.login(email, password);
      // Supabase returns access_token in data
      const tokenToStore = data.access_token || data.token;
      
      localStorage.setItem('token', tokenToStore);
      localStorage.setItem('userEmail', email);
      setToken(tokenToStore);
      setUser({ email });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signup = async (email, password) => {
    try {
      const data = await api.auth.signup(email, password);
      // login automatically after signup if response contains session
      if (data.session) {
          const tokenToStore = data.session.access_token;
          localStorage.setItem('token', tokenToStore);
          localStorage.setItem('userEmail', email);
          setToken(tokenToStore);
          setUser({ email });
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
