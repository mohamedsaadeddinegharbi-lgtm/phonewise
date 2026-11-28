// Recommandation personnalisée : l'utilisateur indique ses contraintes (budget, système, 5G)
// et l'importance de chaque critère (0 à 5). L'API renvoie le top 5 avec un score et une explication.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../utils/format.js';

const CRITERIA = [
  { key: 'performance', label: 'Performances', icon: '⚡', hint: 'RAM, modèle récent' },
  { key: 'camera', label: 'Appareil photo', icon: '📷', hint: 'résolution du capteur' },
  { key: 'battery', label: 'Autonomie', icon: '🔋', hint: 'capacité de la batterie' },
  { key: 'display', label: 'Écran', icon: '🖥️', hint: 'taille et fluidité' },
  { key: 'storage', label: 'Stockage', icon: '💾', hint: 'espace pour photos et applis' },
  { key: 'price', label: 'Prix bas', icon: '💰', hint: 'privilégier les moins chers' },
];

const LEVELS = ['Sans importance', 'Très peu', 'Peu', 'Moyen', 'Important', 'Essentiel'];

const INITIAL = {
  budget: '',
  os: '',
  require5g: false,
  weights: { performance: 3, camera: 3, battery: 3, display: 3, storage: 3, price: 3 },
};

function scoreColor(score) {
  if (score >= 70) return 'bg-success';
  if (score >= 50) return 'bg-primary';
  return 'bg-secondary';
}

export default function Recommend() {
  const [prefs, setPrefs] = useState(INITIAL);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setWeight = (key, value) => setPrefs({ ...prefs, weights: { ...prefs.weights, [key]: Number(value) } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      setResult(await api.getRecommendations(prefs));
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="h3 fw-bold">Trouver mon smartphone</h1>
      <p className="text-muted">Indiquez votre budget et ce qui compte pour vous : PhoneWise classe les téléphones et explique ses choix.</p>

      <div className="row g-4">
        <div className="col-lg-5">
          <form onSubmit={handleSubmit} className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="h6 text-uppercase text-muted mb-3">1. Mes contraintes</h2>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="budget">Budget max (DT)</label>
                  <input id="budget" type="number" min="1" className="form-control" placeholder="ex. 1500"
                    value={prefs.budget} onChange={(e) => setPrefs({ ...prefs, budget: e.target.value })} />
                </div>
                <div className="col-6">
                  <label className="form-label" htmlFor="os">Système</label>
                  <select id="os" className="form-select" value={prefs.os} onChange={(e) => setPrefs({ ...prefs, os: e.target.value })}>
                    <option value="">Indifférent</option>
                    <option value="Android">Android</option>
                    <option value="iOS">iOS</option>
                  </select>
                </div>
              </div>
              <div className="form-check mb-4">
                <input id="require5g" type="checkbox" className="form-check-input" checked={prefs.require5g}
                  onChange={(e) => setPrefs({ ...prefs, require5g: e.target.checked })} />
                <label className="form-check-label" htmlFor="require5g">5G obligatoire</label>
              </div>

              <h2 className="h6 text-uppercase text-muted mb-3">2. Mes priorités</h2>
              {CRITERIA.map((c) => (
                <div className="mb-3" key={c.key}>
                  <div className="d-flex justify-content-between">
                    <label className="form-label mb-0" htmlFor={`w-${c.key}`}>
                      {c.icon} {c.label} <span className="text-muted small">({c.hint})</span>
                    </label>
                    <span className="badge bg-light text-dark border">{LEVELS[prefs.weights[c.key]]}</span>
                  </div>
                  <input id={`w-${c.key}`} type="range" className="form-range" min="0" max="5" step="1"
                    value={prefs.weights[c.key]} onChange={(e) => setWeight(c.key, e.target.value)} />
                </div>
              ))}

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary flex-grow-1" disabled={loading}>
                  {loading ? 'Calcul…' : 'Voir mes recommandations'}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => { setPrefs(INITIAL); setResult(null); }}>
                  Réinitialiser
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-7">
          {error && <div className="alert alert-danger">{error}</div>}
          {!result && !error && (
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex flex-column justify-content-center text-center text-muted p-5">
                <div className="display-4 mb-3" aria-hidden="true">🎯</div>
                <p className="mb-0">Réglez vos priorités puis cliquez sur « Voir mes recommandations ».</p>
              </div>
            </div>
          )}
          {result && (
            <>
              <p className="text-muted small mb-2">
                {result.candidates} téléphone(s) respectent vos contraintes · méthode : {result.method}
              </p>
              {result.results.length === 0 && (
                <div className="alert alert-info">Aucun téléphone ne correspond. Essayez d’augmenter votre budget ou de retirer une contrainte.</div>
              )}
              {result.results.map((p, i) => (
                <div className="card border-0 shadow-sm mb-3" key={p.id}>
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <span className={`badge ${i === 0 ? 'bg-warning text-dark' : 'bg-light text-dark border'} me-2`}>#{i + 1}</span>
                        <span className="text-muted">{p.brand}</span>
                        <h3 className="h5 fw-bold mb-1">{p.model}</h3>
                        <span className="fw-bold text-primary">{formatPrice(p.price_tnd)}</span>
                      </div>
                      <div className="text-end">
                        <div className="small text-muted">Score</div>
                        <div className="fs-3 fw-bold">{p.score}<span className="fs-6 text-muted">/100</span></div>
                      </div>
                    </div>
                    <div className="progress my-2" style={{ height: 8 }} role="progressbar" aria-valuenow={p.score} aria-valuemin="0" aria-valuemax="100">
                      <div className={`progress-bar ${scoreColor(p.score)}`} style={{ width: `${p.score}%` }} />
                    </div>
                    <div className="small fw-semibold mb-1">Pourquoi ce choix :</div>
                    <ul className="small mb-2">
                      {p.reasons.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                    <Link to={`/phones/${p.id}`} className="btn btn-sm btn-outline-primary">Voir la fiche</Link>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
