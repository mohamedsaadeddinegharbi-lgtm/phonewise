// Barre fixe en bas de l'écran : visible dès qu'au moins un téléphone est sélectionné.
import { Link } from 'react-router-dom';
import { MAX_COMPARE, useCompare } from '../context/CompareContext.jsx';

export default function CompareBar() {
  const { ids, clear, message, dismissMessage } = useCompare();
  if (ids.length === 0 && !message) return null;

  return (
    <div className="compare-bar shadow-lg">
      <div className="container d-flex flex-wrap align-items-center gap-2 py-2">
        {message && (
          <span className="badge bg-warning text-dark me-2" role="alert">
            {message}
            <button type="button" className="btn-close btn-close-sm ms-2 align-middle" aria-label="Fermer" onClick={dismissMessage} />
          </span>
        )}
        {ids.length > 0 && (
          <>
            <span className="small">
              <strong>{ids.length}</strong> / {MAX_COMPARE} téléphone(s) sélectionné(s)
            </span>
            <div className="ms-auto d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-light" onClick={clear}>Vider</button>
              <Link
                to={`/compare?ids=${ids.join(',')}`}
                className={`btn btn-sm btn-primary ${ids.length < 2 ? 'disabled' : ''}`}
                aria-disabled={ids.length < 2}
              >
                Comparer ({ids.length}) →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
