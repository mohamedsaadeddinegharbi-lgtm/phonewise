// État d'authentification partagé par toute l'application (Context API).
// Il est conservé dans localStorage pour rester connecté après un rafraîchissement.
//
// Expiration de session : l'utilisateur est déconnecté proprement
//  - à la date d'expiration du jeton (minuteur) ;
//  - ou dès que l'API répond 401 à une requête envoyée avec un jeton (événement émis par api.js).
// La page de connexion affiche alors un message.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStoredAuth, storeAuth, SESSION_EXPIRED_EVENT } from '../api.js';

const AuthContext = createContext(null);

export const SESSION_EXPIRED_MESSAGE = 'Votre session a expiré, veuillez vous reconnecter.';

// Date d'expiration du jeton (en millisecondes), lue dans sa partie centrale (payload JWT)
function expiresAt(token) {
  try {
    const { exp } = JSON.parse(atob(token.split('.')[1]));
    return exp * 1000;
  } catch {
    return 0;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = getStoredAuth();
    if (stored && expiresAt(stored.token) > Date.now()) return stored;
    storeAuth(null); // jeton périmé : on ne le garde pas
    return null;
  });
  const [sessionMessage, setSessionMessage] = useState('');

  const handleLogin = (data) => {
    storeAuth(data);
    setAuth(data);
    setSessionMessage('');
  };

  const handleLogout = useCallback(() => {
    storeAuth(null);
    setAuth(null);
  }, []);

  const expire = useCallback(() => {
    handleLogout();
    setSessionMessage(SESSION_EXPIRED_MESSAGE);
  }, [handleLogout]);

  // 401 reçu par api.js
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, expire);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expire);
  }, [expire]);

  // Minuteur jusqu'à l'expiration du jeton (annulé à la déconnexion ou au changement de jeton)
  useEffect(() => {
    if (!auth?.token) return undefined;
    const delay = expiresAt(auth.token) - Date.now();
    if (delay <= 0) { expire(); return undefined; }
    // setTimeout est limité à environ 24,8 jours : au-delà, on ne programme rien
    if (delay > 2 ** 31 - 1) return undefined;
    const timer = setTimeout(expire, delay);
    return () => clearTimeout(timer);
  }, [auth?.token, expire]);

  const value = {
    user: auth?.user || null,
    isAuthenticated: Boolean(auth),
    isAdmin: auth?.user?.role === 'admin',
    sessionMessage,
    handleLogin,
    handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
