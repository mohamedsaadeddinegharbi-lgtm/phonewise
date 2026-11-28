// Carte d'un téléphone (composant réutilisable, données reçues en props).
// Hook useState : le bouton « Afficher détails / Cacher détails » montre ou cache les caractéristiques secondaires.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, resolutionLabel } from '../utils/format.js';
import CompareButton from './CompareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import PhoneVisual from './PhoneVisual.jsx';

export default function PhoneCard({
  id, brand, model, os, price_tnd, ram_gb, storage_gb, battery_mah, main_camera_mp, has_5g, image_url,
  screen_inches, screen_resolution, refresh_rate_hz, release_year, official_url,
}) {
  const [isDetailsVisible, changeState] = useState(false);

  return (
    <div className="card h-100 phone-card border-0 shadow-sm">
      <PhoneVisual brand={brand} model={model} os={os} has_5g={has_5g} image_url={image_url} />
      <div className="card-body d-flex flex-column">
        <div className="small text-muted">{brand}</div>
        <h5 className="card-title fw-bold mb-2">
          <Link to={`/phones/${id}`} className="text-reset text-decoration-none">{model}</Link>
        </h5>
        <div className="spec-list mb-2">
          <span>RAM <strong>{ram_gb} Go</strong></span>
          <span>Stockage <strong>{storage_gb} Go</strong></span>
          <span>Batterie <strong>{battery_mah} mAh</strong></span>
          <span>Photo <strong>{main_camera_mp} MP</strong></span>
        </div>

        {isDetailsVisible && (
          <div className="spec-list extra-specs mb-2">
            <span>Écran <strong>{screen_inches}″</strong></span>
            <span>Définition <strong>{resolutionLabel(screen_resolution) || '—'}</strong></span>
            <span>Fluidité <strong>{refresh_rate_hz} Hz</strong></span>
            <span>Année <strong>{release_year}</strong></span>
            <span>5G <strong>{has_5g ? 'Oui' : 'Non'}</strong></span>
            {official_url && (
              <a href={official_url} target="_blank" rel="noopener noreferrer" className="official-link">Site officiel ↗</a>
            )}
          </div>
        )}
        <button
          type="button"
          className="btn btn-link btn-sm p-0 mb-2 align-self-start text-decoration-none"
          onClick={() => changeState(!isDetailsVisible)}
          aria-expanded={isDetailsVisible}
        >
          {isDetailsVisible ? '− Cacher détails' : '+ Afficher détails'}
        </button>

        <div className="mt-auto">
          <div className="price mb-2">{formatPrice(price_tnd)}</div>
          <div className="d-flex gap-1">
            <Link to={`/phones/${id}`} className="btn btn-primary btn-sm flex-grow-1">Voir la fiche</Link>
            <CompareButton id={id} />
            <FavoriteButton id={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
