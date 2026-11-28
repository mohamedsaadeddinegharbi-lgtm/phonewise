// Page « Mes favoris » : les téléphones mis de côté par l'utilisateur connecté.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import PhoneCard from '../components/PhoneCard.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import Loader from '../components/Loader.jsx';

export default function Favorites() {
  const { ids, ready, error: toggleError } = useFavorites();
  const [phones, setPhones] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getFavorites().then(setPhones).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!phones) return <Loader />;

  // Un téléphone retiré (cœur décoché) disparaît tout de suite de la grille.
  // Tant que le contexte des favoris n'est pas chargé, on affiche la liste reçue telle quelle.
  const visible = ready ? phones.filter((p) => ids.has(p.id)) : phones;

  return (
    <>
      <div className="page-header">
        <h1 className="h3">Mes favoris</h1>
        <p>Les téléphones que vous avez mis de côté.</p>
      </div>
      {toggleError && <div className="alert alert-warning">{toggleError}</div>}
      {visible.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center p-5">
            <div className="display-5 mb-3" aria-hidden="true">♡</div>
            <p>Vous n'avez pas encore de favoris.</p>
            <Link to="/phones" className="btn btn-primary">Parcourir le catalogue</Link>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {visible.map((p) => (
            <div className="col" key={p.id}><PhoneCard {...p} /></div>
          ))}
        </div>
      )}
    </>
  );
}
