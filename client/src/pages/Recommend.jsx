// Recommandation personnalisée : l'utilisateur indique ses contraintes (budget, système, 5G),
// l'importance de chaque critère (0 à 5) et la méthode de décision :
//  - SAW : somme pondérée, score sur 100 ;
//  - ELECTRE I : surclassement (concordance / discordance) ;
//  - les deux côte à côte, pour comparer les classements.
import { useState } from 'react';
import { api } from '../api.js';
import RecommendationList from '../components/RecommendationList.jsx';

const CRITERIA = [
  { key: 'performance', label: 'Performances', icon: '⚡', hint: 'RAM, modèle récent' },
  { key: 'camera', label: 'Appareil photo', icon: '📷', hint: 'résolution du capteur' },
  { key: 'battery', label: 'Autonomie', icon: '🔋', hint: 'capacité de la batterie' },
  { key: 'display', label: 'Écran', icon: '🖥️', hint: 'taille et fluidité' },
  { key: 'storage', label: 'Stockage', icon: '💾', hint: 'espace pour photos et applis' },
  { key: 'price', label: 'Prix bas', icon: '💰', hint: 'privilégier les moins chers' },
];

const LEVELS = ['Sans importance', 'Très peu', 'Peu', 'Moyen', 'Important', 'Essentiel'];

// Méthodes présentées du point de vue de l'utilisateur ; le nom technique reste affiché en petit
const METHODS = [
  {
    key: 'SAW', label: 'Meilleur compromis', tech: 'SAW',
    hint: 'Un score sur 100 pour chaque téléphone : un point fort peut compenser un point faible.',
  },
  {
    key: 'ELECTRE', label: 'Sans point faible', tech: 'ELECTRE I',
    hint: 'Les téléphones s’affrontent deux à deux : un gros point faible élimine un modèle, même s’il brille ailleurs.',
  },
  {
    key: 'BOTH', label: 'Comparer les deux', tech: 'SAW + ELECTRE',
    hint: 'Les deux classements côte à côte : un modèle présent dans les deux est un choix sûr.',
  },
];

const INITIAL = {
  method: 'SAW',
  thresholds: { c: 0.7, d: 0.3 },
  budget: '',
  os: '',
  require5g: false,
  minimums: {},
  weights: { performance: 3, camera: 3, battery: 3, display: 3, storage: 3, price: 3 },
};

// Exigences minimales : chaque liste propose des seuils courants ('' = indifférent)
const MINIMUM_FIELDS = [
  { key: 'storage_gb', label: 'Stockage', options: [[64, '64 Go'], [128, '128 Go'], [256, '256 Go'], [512, '512 Go']] },
  { key: 'ram_gb', label: 'Mémoire vive', options: [[4, '4 Go'], [6, '6 Go'], [8, '8 Go'], [12, '12 Go']] },
  { key: 'screen_resolution', label: 'Définition', options: [['HD', 'HD+'], ['FHD', 'Full HD+'], ['QHD', 'Quad HD+']] },
  { key: 'refresh_rate_hz', label: 'Fluidité de l’écran', options: [[90, '90 Hz'], [120, '120 Hz'], [144, '144 Hz']] },
  { key: 'battery_mah', label: 'Batterie', options: [[4500, '4 500 mAh'], [5000, '5 000 mAh']] },
  { key: 'main_camera_mp', label: 'Appareil photo', options: [[48, '48 MP'], [50, '50 MP'], [108, '108 MP'], [200, '200 MP']] },
];

export default function Recommend() {
  const [prefs, setPrefs] = useState(INITIAL);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setWeight = (key, value) => setPrefs({ ...prefs, weights: { ...prefs.weights, [key]: Number(value) } });
  const setThreshold = (key, value) => setPrefs({ ...prefs, thresholds: { ...prefs.thresholds, [key]: Number(value) } });
  const setMinimum = (key, value) => {
    const minimums = { ...prefs.minimums };
    if (value === '') delete minimums[key];
    else minimums[key] = key === 'screen_resolution' ? value : Number(value);
    setPrefs({ ...prefs, minimums });
  };
  const minimumsCount = Object.keys(prefs.minimums).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { thresholds, ...rest } = prefs;
      const body = prefs.method === 'SAW' ? rest : prefs;
      setResult({ method: prefs.method, data: await api.getRecommendations(body) });
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="h3">Trouver mon smartphone</h1>
        <p>Indiquez votre budget et ce qui compte pour vous : PhoneWise classe les téléphones et explique ses choix.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5 col-xl-4">
          <form onSubmit={handleSubmit} className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="h6 text-uppercase text-muted mb-3">1. Méthode de décision</h2>
              <div className="d-flex gap-2 mb-2 method-switch" role="group" aria-label="Méthode de décision">
                {METHODS.map((m) => (
                  <span key={m.key} className="d-contents">
                    <input type="radio" className="btn-check" name="method" id={`m-${m.key}`} autoComplete="off"
                      checked={prefs.method === m.key} onChange={() => setPrefs({ ...prefs, method: m.key })} />
                    <label className="btn btn-outline-primary btn-sm flex-fill method-option" htmlFor={`m-${m.key}`}>
                      <span className="d-block fw-semibold">{m.label}</span>
                      <span className="d-block method-tech">{m.tech}</span>
                    </label>
                  </span>
                ))}
              </div>
              <p className="small text-muted mb-3">{METHODS.find((m) => m.key === prefs.method).hint}</p>
              {prefs.method !== 'SAW' && (
                <details className="mb-4 small">
                  <summary className="text-primary">Options avancées (seuils ELECTRE)</summary>
                  <div className="mt-2">
                    <label className="form-label mb-0" htmlFor="t-c">
                      Seuil de concordance c = <strong>{prefs.thresholds.c.toFixed(2)}</strong>
                      <span className="text-muted"> (part minimale des critères où il doit faire au moins aussi bien)</span>
                    </label>
                    <input id="t-c" type="range" className="form-range" min="0.5" max="1" step="0.05"
                      value={prefs.thresholds.c} onChange={(e) => setThreshold('c', e.target.value)} />
                    <label className="form-label mb-0" htmlFor="t-d">
                      Seuil de discordance d = <strong>{prefs.thresholds.d.toFixed(2)}</strong>
                      <span className="text-muted"> (plus grand retard toléré sur un critère)</span>
                    </label>
                    <input id="t-d" type="range" className="form-range" min="0" max="1" step="0.05"
                      value={prefs.thresholds.d} onChange={(e) => setThreshold('d', e.target.value)} />
                  </div>
                </details>
              )}

              <h2 className="h6 text-uppercase text-muted mb-3">2. Mes contraintes</h2>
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

              <details className="mb-4 minimums" open={minimumsCount > 0}>
                <summary className="fw-semibold">
                  Exigences minimales
                  {minimumsCount > 0 && <span className="badge bg-primary ms-2">{minimumsCount}</span>}
                  <span className="text-muted fw-normal small"> (stockage, Full HD, Hz…)</span>
                </summary>
                <div className="row g-2 mt-1">
                  {MINIMUM_FIELDS.map((f) => (
                    <div className="col-6" key={f.key}>
                      <label className="form-label small mb-1" htmlFor={`min-${f.key}`}>{f.label}</label>
                      <select
                        id={`min-${f.key}`}
                        className="form-select form-select-sm"
                        value={prefs.minimums[f.key] ?? ''}
                        onChange={(e) => setMinimum(f.key, e.target.value)}
                      >
                        <option value="">Indifférent</option>
                        {f.options.map(([value, text]) => <option key={value} value={value}>{text} min.</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </details>

              <h2 className="h6 text-uppercase text-muted mb-3">3. Mes priorités</h2>
              {CRITERIA.map((c) => (
                <div className="mb-3" key={c.key}>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <label className="form-label mb-0" htmlFor={`w-${c.key}`}>
                      {c.icon} {c.label} <span className="text-muted small">({c.hint})</span>
                    </label>
                    <span className="badge bg-light text-dark border text-nowrap">{LEVELS[prefs.weights[c.key]]}</span>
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

        <div className="col-lg-7 col-xl-8">
          {error && <div className="alert alert-danger">{error}</div>}
          {!result && !error && (
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex flex-column justify-content-center p-5">
                <div className="text-center mb-4">
                  <div className="display-5 mb-2" aria-hidden="true">🎯</div>
                  <h2 className="h5 fw-bold">Votre top 5 en trois étapes</h2>
                </div>
                <ol className="how-steps">
                  <li><strong>Choisissez une méthode</strong> : SAW donne un score sur 100, ELECTRE I compare les modèles deux à deux.</li>
                  <li><strong>Fixez vos contraintes</strong> : budget, système, 5G.</li>
                  <li><strong>Réglez vos priorités</strong> puis cliquez sur « Voir mes recommandations » : chaque résultat est expliqué.</li>
                </ol>
              </div>
            </div>
          )}
          {result && result.method !== 'BOTH' && (
            <>
              <p className="text-muted small mb-2">
                {result.data.candidates} téléphone(s) respectent vos contraintes · méthode : {result.data.method}
                {result.data.parameters && ` (c = ${result.data.parameters.c}, d = ${result.data.parameters.d})`}
              </p>
              <RecommendationList result={result.data} method={result.method} />
            </>
          )}
          {result && result.method === 'BOTH' && (
            <>
              <div className="alert alert-light border small">
                <strong>{result.data.common.length} téléphone(s) sur 5</strong> sont communs aux deux méthodes.
                {' '}{result.data.saw.candidates} téléphone(s) respectent vos contraintes.
              </div>
              <div className="row g-3">
                <div className="col-xl-6">
                  <h2 className="h6 fw-bold">Meilleur compromis <span className="text-muted fw-normal">· SAW, somme pondérée</span></h2>
                  <RecommendationList result={result.data.saw} method="SAW" highlightIds={result.data.common} compact />
                </div>
                <div className="col-xl-6">
                  <h2 className="h6 fw-bold">Sans point faible <span className="text-muted fw-normal">· ELECTRE I, surclassement</span></h2>
                  <RecommendationList result={result.data.electre} method="ELECTRE" highlightIds={result.data.common} compact />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
