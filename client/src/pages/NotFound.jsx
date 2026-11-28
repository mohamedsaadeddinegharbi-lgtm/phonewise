import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card border-0 shadow-sm mx-auto my-4" style={{ maxWidth: 520 }}>
      <div className="card-body text-center p-5">
        <div className="display-3 fw-bold text-primary">404</div>
        <h1 className="h4 fw-bold">Page introuvable</h1>
        <p className="text-muted">Cette page n’existe pas ou a été déplacée.</p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/recommend" className="btn btn-primary">Trouver un smartphone</Link>
          <Link to="/phones" className="btn btn-outline-primary">Voir le catalogue</Link>
        </div>
      </div>
    </div>
  );
}
