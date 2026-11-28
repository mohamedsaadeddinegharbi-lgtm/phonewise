// Affiche une liste de résultats de recommandation (méthode SAW ou ELECTRE).
// - SAW : score sur 100 avec une barre de progression ;
// - ELECTRE : solde net de surclassement et badge « Meilleur choix ».
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import CompareButton from './CompareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import CriteriaBars from './CriteriaBars.jsx';
import PhoneThumb from './PhoneThumb.jsx';

function scoreColor(score) {
  if (score >= 70) return 'bg-success';
  if (score >= 50) return 'bg-primary';
  return 'bg-secondary';
}

const signed = (n) => (n > 0 ? `+${n}` : String(n));

export default function RecommendationList({ result, method, highlightIds = [], compact = false }) {
  if (!result) return null;
  const isElectre = method === 'ELECTRE';

  if (result.results.length === 0) {
    return (
      <div className="alert alert-info">
        Aucun téléphone ne correspond. Essayez d’augmenter votre budget ou de retirer une contrainte.
      </div>
    );
  }

  return (
    <>
      {result.results.map((p, i) => (
        <div className={`card border-0 shadow-sm mb-3 result-card ${highlightIds.includes(p.id) ? 'result-common' : ''}`} key={p.id}>
          <div className={`card-body ${compact ? 'p-3' : ''}`}>
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div className="d-flex gap-3 align-items-start">
                {!compact && <PhoneThumb {...p} size={84} />}
                <div>
                <span className={`badge rank-badge ${i === 0 ? 'rank-first' : ''} me-2`}>#{i + 1}</span>
                <span className="text-muted small">{p.brand}</span>
                <h3 className={`${compact ? 'h6' : 'h5'} fw-bold mb-1`}>{p.model}</h3>
                <span className="fw-bold text-primary">{formatPrice(p.price_tnd)}</span>
                <div className="mt-1 d-flex flex-wrap gap-1">
                  {isElectre && p.notOutranked && <span className="badge bg-success">Meilleur choix</span>}
                  {highlightIds.includes(p.id) && <span className="badge bg-info text-dark">Dans les deux classements</span>}
                </div>
                </div>
              </div>
              <div className="text-end">
                {isElectre ? (
                  <>
                    <div className="small text-muted">Solde net</div>
                    <div className="fs-3 fw-bold">{signed(p.netFlow)}</div>
                    <div className="small text-muted">surclasse {p.outranks} · surclassé {p.outrankedBy}</div>
                  </>
                ) : (
                  <>
                    <div className="small text-muted">Score</div>
                    <div className="fs-3 fw-bold">{p.score}<span className="fs-6 text-muted">/100</span></div>
                  </>
                )}
              </div>
            </div>
            {!isElectre && (
              <div className="progress my-2" style={{ height: 8 }} role="progressbar" aria-valuenow={p.score} aria-valuemin="0" aria-valuemax="100">
                <div className={`progress-bar ${scoreColor(p.score)}`} style={{ width: `${p.score}%` }} />
              </div>
            )}
            <div className={compact ? '' : 'row g-3 mt-1'}>
              <div className={compact ? '' : 'col-md-7'}>
                <div className="small fw-semibold mb-1 mt-2">Pourquoi ce choix :</div>
                <ul className="small mb-2 reasons">
                  {p.reasons.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div className={compact ? 'mb-2' : 'col-md-5'}>
                <div className="small fw-semibold mb-1 mt-2">Profil (sur 100)</div>
                <CriteriaBars criteria={p.criteria} />
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <Link to={`/phones/${p.id}`} className="btn btn-sm btn-outline-primary">Voir la fiche</Link>
              <CompareButton id={p.id} />
              <FavoriteButton id={p.id} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
