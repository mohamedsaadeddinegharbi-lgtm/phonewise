// État d'authentification partagé par toute l'application (Context API).
// Il est conservé dans localStorage pour rester connecté après un rafraîchissement.
import { createContext, useContext, useState } from 'react';
import { getStoredAuth, storeAuth } from '../api.js';

const AuthContext = createContext(null);

function isExpired(token) {
  try {
    const { exp } = JSON.parse(atob(token.split('.')[1]));
    return exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = getStoredAuth();
    return stored && !isExpired(stored.token) ? stored : null;
  });

  const handleLogin = (data) => {
    storeAuth(data);
    setAuth(data);
  };

  const handleLogout = () => {
    storeAuth(null);
    setAuth(null);
  };

  const value = {
    user: auth?.user || null,
    isAuthenticated: Boolean(auth),
    isAdmin: auth?.user?.role === 'admin',
    handleLogin,
    handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
