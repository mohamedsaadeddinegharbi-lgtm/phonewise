// Visuel d'un téléphone : sa photo officielle si elle existe (colonne image_url),
// sinon une silhouette aux couleurs de la marque, sur le même fond blanc que les photos.
import { useState } from 'react';
import { brandGradient, brandInitials } from '../utils/brand.js';

export default function PhoneVisual({ brand, model, os, has_5g: has5g, image_url: imageUrl, large = false }) {
  const [broken, setBroken] = useState(false); // image introuvable : on revient à la silhouette
  const showPhoto = Boolean(imageUrl) && !broken;

  return (
    <div className={`phone-visual ${large ? 'large' : ''}`}>
      <div className="badges">
        <span className="badge bg-light text-dark border">{os}</span>
        {Boolean(has5g) && <span className="badge bg-dark ms-1">5G</span>}
      </div>
      {showPhoto ? (
        <img src={imageUrl} alt={`${brand} ${model || ''}`.trim()} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <div className="phone-silhouette" style={{ background: brandGradient(brand) }} aria-hidden="true">
          {brandInitials(brand)}
        </div>
      )}
    </div>
  );
}
