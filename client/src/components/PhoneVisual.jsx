// Visuel d'un téléphone : silhouette sur un dégradé aux couleurs de la marque, avec badges système / 5G.
import { brandGradient, brandInitials } from '../utils/brand.js';

export default function PhoneVisual({ brand, os, has_5g: has5g, large = false }) {
  return (
    <div className={`phone-visual ${large ? 'large' : ''}`} style={{ background: brandGradient(brand) }} aria-hidden="true">
      <div className="badges">
        <span className="badge bg-light text-dark">{os}</span>
        {Boolean(has5g) && <span className="badge bg-dark ms-1">5G</span>}
      </div>
      <div className="phone-silhouette">{brandInitials(brand)}</div>
    </div>
  );
}
