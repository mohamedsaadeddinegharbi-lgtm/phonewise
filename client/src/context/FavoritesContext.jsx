// Favoris de l'utilisateur connecté, partagés par toutes les pages (bouton cœur, page « Mes favoris »).
// Les identifiants sont chargés une fois après la connexion et vidés à la déconnexion.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [ids, setIds] = useState(() => new Set());
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false); // vrai une fois les favoris chargés avec succès
  const [error, setError] = useState('');
  const [pending, setPending] = useState(() => new Set()); // requêtes en cours (bouton désactivé)

  useEffect(() => {
    setReady(false);
    if (!isAuthenticated) { setIds(new Set()); return; }
    setLoading(true);
    api.getFavorites()
      .then((phones) => { setIds(new Set(phones.map((p) => p.id))); setReady(true); })
      .catch(() => setIds(new Set()))
      .finally(() => setLoading(false));
  }, [isAuthenticated, user?.id]);

  // Mise à jour « optimiste » : l'interface change tout de suite, et revient en arrière si l'API échoue
  const toggle = useCallback(async (id) => {
    if (pending.has(id)) return; // un clic à la fois : pas de requêtes croisées
    const wasFavorite = ids.has(id);
    setPending((current) => new Set(current).add(id));
    const update = (add) => setIds((current) => {
      const next = new Set(current);
      if (add) next.add(id); else next.delete(id);
      return next;
    });
    update(!wasFavorite);
    setError('');
    try {
      if (wasFavorite) await api.removeFavorite(id);
      else await api.addFavorite(id);
    } catch (err) {
      update(wasFavorite);
      setError(`Impossible de mettre à jour vos favoris : ${err.message}`);
    } finally {
      setPending((current) => { const next = new Set(current); next.delete(id); return next; });
    }
  }, [ids, pending]);

  const value = useMemo(() => ({
    ids, toggle, loading, ready, error, pending, dismissError: () => setError(''),
  }), [ids, toggle, loading, ready, error, pending]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => useContext(FavoritesContext);
