import { useEffect, useState } from 'react';
import { api } from '../api.js';
import PhoneCard from '../components/PhoneCard.jsx';
import Loader from '../components/Loader.jsx';

const INITIAL_FILTERS = { q: '', brand: '', os: '', maxPrice: '' };
const INITIAL_DISPLAY = { minResolution: '', minHz: '' };

export default function Phones() {
  const [phones, setPhones] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  // Filtre écran (définition + Hz minimum) : quand il est actif, il remplace les autres filtres
  const [display, setDisplay] = useState(INITIAL_DISPLAY);
  const displayActive = Boolean(display.minResolution || display.minHz);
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
      const request = displayActive ? api.getPhonesByDisplay(display) : api.getPhones(filters);
      request
        .then((data) => { setPhones(data); setError(''); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, display, displayActive]);

  const update = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });
  const updateDisplay = (field) => (e) => setDisplay({ ...display, [field]: e.target.value });

  return (
    <>
      <div className="page-header">
        <h1 className="h3">Catalogue</h1>
        <p>{phones.length} smartphone(s) · ajoutez-en jusqu’à 3 au comparateur ou à vos favoris.</p>
      </div>

      <div className={`card border-0 shadow-sm mb-3 ${displayActive ? 'opacity-50' : ''}`}>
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

      {/* Filtre écran : appelle GET /api/phones/display (définition et fréquence minimales uniquement) */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body row g-2 align-items-center">
          <div className="col-md-3 fw-semibold">🖥️ Filtre écran</div>
          <div className="col-md-3">
            <select className="form-select" value={display.minResolution} onChange={updateDisplay('minResolution')} aria-label="Définition minimale">
              <option value="">Définition : indifférente</option>
              <option value="HD">HD minimum</option>
              <option value="FHD">Full HD minimum</option>
              <option value="QHD">Quad HD minimum</option>
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={display.minHz} onChange={updateDisplay('minHz')} aria-label="Fréquence minimale">
              <option value="">Fréquence : indifférente</option>
              <option value="90">90 Hz minimum</option>
              <option value="120">120 Hz minimum</option>
              <option value="144">144 Hz minimum</option>
            </select>
          </div>
          <div className="col-md-3 d-grid">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setDisplay(INITIAL_DISPLAY)} disabled={!displayActive}>
              Retirer le filtre écran
            </button>
          </div>
          {displayActive && (
            <div className="col-12 small text-muted">Filtre écran actif : les autres filtres du catalogue sont ignorés.</div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && phones.length === 0 && <Loader />}
      {!loading && !error && phones.length === 0 && (
        <div className="alert alert-info">Aucun smartphone ne correspond à ces critères.</div>
      )}

      <div className="row g-3">
        {phones.map((p) => (
          <div className="col-sm-6 col-lg-4 col-xxl-3" key={p.id}>
            <PhoneCard {...p} />
          </div>
        ))}
      </div>
    </>
  );
}
