import { useEffect, useState } from 'react';
import { api } from '../api.js';
import PhoneCard from '../components/PhoneCard.jsx';

const INITIAL_FILTERS = { q: '', brand: '', os: '', maxPrice: '' };

export default function Phones() {
  const [phones, setPhones] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Chargement des marques une seule fois, à l'affichage de la page
  useEffect(() => {
    api.getBrands().then(setBrands).catch(() => setBrands([]));
  }, []);

  // Rechargement des téléphones à chaque changement de filtre (petit délai pour la saisie)
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api.getPhones(filters)
        .then((data) => { setPhones(data); setError(''); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const update = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });

  return (
    <>
      <div className="d-flex justify-content-between align-items-end mb-3">
        <div>
          <h1 className="h3 fw-bold mb-0">Catalogue</h1>
          <p className="text-muted mb-0">{phones.length} smartphone(s)</p>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body row g-2">
          <div className="col-md-4">
            <input className="form-control" placeholder="Rechercher un modèle ou une marque…" value={filters.q} onChange={update('q')} aria-label="Recherche" />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={filters.brand} onChange={update('brand')} aria-label="Marque">
              <option value="">Toutes les marques</option>
              {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={filters.os} onChange={update('os')} aria-label="Système">
              <option value="">Android et iOS</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
            </select>
          </div>
          <div className="col-md-2">
            <input type="number" min="0" className="form-control" placeholder="Budget max (DT)" value={filters.maxPrice} onChange={update('maxPrice')} aria-label="Budget maximum" />
          </div>
          <div className="col-md-1 d-grid">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setFilters(INITIAL_FILTERS)} title="Réinitialiser">↺</button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <p className="text-muted">Chargement…</p>}
      {!loading && !error && phones.length === 0 && (
        <div className="alert alert-info">Aucun smartphone ne correspond à ces critères.</div>
      )}

      <div className="row g-3">
        {phones.map((p) => (
          <div className="col-sm-6 col-lg-4 col-xl-3" key={p.id}>
            <PhoneCard {...p} />
          </div>
        ))}
      </div>
    </>
  );
}
