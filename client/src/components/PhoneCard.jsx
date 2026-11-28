import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import CompareButton from './CompareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';

export default function PhoneCard({ id, brand, model, os, price_tnd, ram_gb, storage_gb, battery_mah, main_camera_mp, has_5g }) {
  return (
    <div className="card h-100 phone-card border-0 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className="phone-icon" aria-hidden="true">📱</span>
          <div className="text-end">
            <span className={`badge ${os === 'iOS' ? 'bg-secondary' : 'bg-success'}`}>{os}</span>
            {Boolean(has_5g) && <span className="badge bg-info text-dark ms-1">5G</span>}
          </div>
        </div>
        <h6 className="text-muted mb-0">{brand}</h6>
        <h5 className="card-title">{model}</h5>
        <ul className="list-unstyled small mb-3">
          <li>💾 {ram_gb} Go RAM · {storage_gb} Go</li>
          <li>🔋 {battery_mah} mAh</li>
          <li>📷 {main_camera_mp} MP</li>
        </ul>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <span className="fs-5 fw-bold text-primary">{formatPrice(price_tnd)}</span>
          <div className="d-flex gap-1">
            <FavoriteButton id={id} />
            <CompareButton id={id} />
            <Link to={`/phones/${id}`} className="btn btn-outline-primary btn-sm">Détails</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
