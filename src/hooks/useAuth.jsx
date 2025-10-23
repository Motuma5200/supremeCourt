import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate checking existing session (replace with real check)
    const raw = localStorage.getItem('sc_user');
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch (e) {
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  // login can accept either a username string (legacy/demo) or a user object returned from backend
  const login = (userOrName) => {
    let u;
    if (!userOrName) {
      u = { name: 'User' };
    } else if (typeof userOrName === 'string') {
      u = { name: userOrName };
    } else if (typeof userOrName === 'object') {
      // normalize: prefer userOrName.user if present
      const raw = userOrName.user || userOrName;
      u = {
        id: raw.id || raw.user_id || raw.uid || null,
        name: raw.name || raw.username || raw.email || 'User',
        role: raw.role || raw.user_role || raw.type || 'user',
        raw: raw
      };
    } else {
      u = { name: 'User' };
    }
    try {
      localStorage.setItem('sc_user', JSON.stringify(u));
    } catch (e) {
      // ignore storage errors
    }
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('sc_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default function useAuth() {
  return useContext(AuthContext);
}
