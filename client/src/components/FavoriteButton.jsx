// Bouton cœur : ajoute ou retire un téléphone des favoris.
import { useFavorites } from '../context/FavoritesContext.jsx';

export default function FavoriteButton({ id, size = 'sm', withLabel = false }) {
  const { ids, toggle, pending } = useFavorites();
  const active = ids.has(id);
  const label = active ? 'Retirer des favoris' : 'Ajouter aux favoris';
  return (
    <button
      type="button"
      className={`btn btn-${size} favorite-btn ${active ? 'btn-danger' : 'btn-outline-danger'}`}
      onClick={() => toggle(id)}
      disabled={pending.has(id)}
      aria-pressed={active}
      aria-label={label}
      title={label}
    >
      {active ? '♥' : '♡'}{withLabel && <span className="ms-1">{active ? 'Dans mes favoris' : 'Ajouter aux favoris'}</span>}
    </button>
  );
}
