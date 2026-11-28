// Sélection des téléphones à comparer (3 au maximum), partagée par toutes les pages.
// Elle est conservée dans localStorage pour survivre à un rafraîchissement.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const MAX_COMPARE = 3;
const KEY = 'phonewise_compare';

const CompareContext = createContext(null);

function readStored() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids.filter(Number.isInteger).slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [ids, setIds] = useState(readStored);
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids]);

  // Le message d'avertissement disparaît tout seul après 4 secondes
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const toggle = useCallback((id) => {
    setMessage('');
    setIds((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= MAX_COMPARE) {
        setMessage(`Vous pouvez comparer ${MAX_COMPARE} téléphones au maximum`);
        return current;
      }
      return [...current, id];
    });
  }, []);

  const value = useMemo(() => ({
    ids,
    toggle,
    clear: () => { setIds([]); setMessage(''); },
    isSelected: (id) => ids.includes(id),
    full: ids.length >= MAX_COMPARE,
    message,
    dismissMessage: () => setMessage(''),
  }), [ids, toggle, message]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export const useCompare = () => useContext(CompareContext);
