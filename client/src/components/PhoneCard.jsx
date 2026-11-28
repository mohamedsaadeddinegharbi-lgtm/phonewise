import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import CompareButton from './CompareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import PhoneVisual from './PhoneVisual.jsx';

export default function PhoneCard({ id, brand, model, os, price_tnd, ram_gb, storage_gb, battery_mah, main_camera_mp, has_5g, image_url }) {
  return (
    <div className="card h-100 phone-card border-0 shadow-sm">
      <PhoneVisual brand={brand} model={model} os={os} has_5g={has_5g} image_url={image_url} />
      <div className="card-body d-flex flex-column">
        <div className="small text-muted">{brand}</div>
        <h5 className="card-title fw-bold mb-2">
          <Link to={`/phones/${id}`} className="text-reset text-decoration-none">{model}</Link>
        </h5>
        <div className="spec-list mb-3">
          <span>RAM <strong>{ram_gb} Go</strong></span>
          <span>Stockage <strong>{storage_gb} Go</strong></span>
          <span>Batterie <strong>{battery_mah} mAh</strong></span>
          <span>Photo <strong>{main_camera_mp} MP</strong></span>
        </div>
        <div className="mt-auto">
          <div className="price mb-2">{formatPrice(price_tnd)}</div>
          <div className="d-flex gap-1">
            <Link to={`/phones/${id}`} className="btn btn-primary btn-sm flex-grow-1">Détails</Link>
            <CompareButton id={id} />
            <FavoriteButton id={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
