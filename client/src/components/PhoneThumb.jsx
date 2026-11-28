// Petite vignette d'un téléphone (photo officielle ou pastille aux couleurs de la marque)
import { useState } from 'react';
import { brandGradient, brandInitials } from '../utils/brand.js';

export default function PhoneThumb({ brand, model, image_url: imageUrl, size = 56 }) {
  const [broken, setBroken] = useState(false);
  if (imageUrl && !broken) {
    return (
      <span className="phone-thumb" style={{ width: size, height: size }}>
        <img src={imageUrl} alt={`${brand} ${model || ''}`.trim()} loading="lazy" onError={() => setBroken(true)} />
      </span>
    );
  }
  return (
    <span className="phone-thumb fallback" style={{ width: size, height: size }} aria-hidden="true">
      <span style={{ background: brandGradient(brand) }}>{brandInitials(brand)}</span>
    </span>
  );
}
