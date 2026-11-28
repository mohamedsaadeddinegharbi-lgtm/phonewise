// Fiche détaillée d'un smartphone : caractéristiques sous forme de tuiles,
// et position du modèle dans le catalogue pour les principales caractéristiques.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice, resolutionLabel } from '../utils/format.js';
import FavoriteButton from '../components/FavoriteButton.jsx';
import CompareButton from '../components/CompareButton.jsx';
import PhoneVisual from '../components/PhoneVisual.jsx';
import Loader from '../components/Loader.jsx';

const SPECS = [
  ['⚙️', 'Système', (p) => p.os],
  ['📅', 'Année de sortie', (p) => p.release_year],
  ['⚡', 'Mémoire vive', (p) => p.ram_gb && `${p.ram_gb} Go`],
  ['💾', 'Stockage', (p) => p.storage_gb && `${p.storage_gb} Go`],
  ['🔋', 'Batterie', (p) => p.battery_mah && `${p.battery_mah} mAh`],
  ['📷', 'Appareil photo', (p) => p.main_camera_mp && `${p.main_camera_mp} MP`],
  ['📱', 'Écran', (p) => p.screen_inches && `${p.screen_inches} pouces`],
  ['🔍', 'Définition', (p) => resolutionLabel(p.screen_resolution)],
  ['🖥️', 'Rafraîchissement', (p) => p.refresh_rate_hz && `${p.refresh_rate_hz} Hz`],
  ['📶', '5G', (p) => (p.has_5g ? 'Oui' : 'Non')],
];

// Caractéristiques comparées au reste du catalogue (lowerIsBetter : pour le prix, moins cher = mieux)
const POSITION = [
  ['Prix', 'price_tnd', true],
  ['Batterie', 'battery_mah', false],
  ['Appareil photo', 'main_camera_mp', false],
  ['Mémoire vive', 'ram_gb', false],
  ['Stockage', 'storage_gb', false],
];

// Part des téléphones du catalogue que ce modèle égale ou dépasse sur une caractéristique (0 à 100)
function percentile(phone, catalogue, key, lowerIsBetter) {
  const values = catalogue.map((p) => Number(p[key])).filter((v) => !Number.isNaN(v));
  const mine = Number(phone[key]);
  if (values.length === 0 || Number.isNaN(mine)) return null;
  const beaten = values.filter((v) => (lowerIsBetter ? v >= mine : v <= mine)).length;
  return Math.round((beaten / values.length) * 100);
}

export default function PhoneDetail() {
  const { id } = useParams();
  const [phone, setPhone] = useState(null);
  const [catalogue, setCatalogue] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setPhone(null);
    api.getPhone(id).then(setPhone).catch((err) => setError(err.message));
    api.getPhones().then(setCatalogue).catch(() => setCatalogue([]));
  }, [id]);

  if (error) {
    return (
      <>
        <div className="alert alert-warning">{error}</div>
        <Link to="/phones">← Retour au catalogue</Link>
      </>
    );
  }
  if (!phone) return <Loader />;

  return (
    <>
      <Link to="/phones" className="d-inline-block mb-3 text-decoration-none">← Retour au catalogue</Link>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <PhoneVisual brand={phone.brand} model={phone.model} os={phone.os} has_5g={phone.has_5g} image_url={phone.image_url} large />
              <div className="mt-4">
                <div className="text-muted">{phone.brand}</div>
                <h1 className="h2 fw-bold mb-1">{phone.model}</h1>
                <div className="display-6 fw-bold text-primary mb-3">{formatPrice(phone.price_tnd)}</div>
                <div className="d-flex flex-wrap gap-2">
                  <FavoriteButton id={phone.id} withLabel size="md" />
                  <CompareButton id={phone.id} size="md" />
                  {phone.official_url && (
                    <a href={phone.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary">Site officiel ↗</a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h2 className="section-title mb-3">Caractéristiques</h2>
              <div className="spec-tiles">
                {SPECS.map(([icon, label, get]) => (
                  <div className="spec-tile" key={label}>
                    <span className="spec-icon" aria-hidden="true">{icon}</span>
                    <div>
                      <div className="spec-label">{label}</div>
                      <div className="fw-semibold">{get(phone) || '—'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {catalogue.length > 1 && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h2 className="section-title mb-1">Position dans le catalogue</h2>
                <p className="small text-muted mb-3">
                  Part des {catalogue.length} modèles du catalogue que ce téléphone égale ou dépasse.
                </p>
                <div className="criteria-bars">
                  {POSITION.map(([label, key, lowerIsBetter]) => {
                    const value = percentile(phone, catalogue, key, lowerIsBetter);
                    if (value === null) return null;
                    return (
                      <div className="criteria-row" key={key}>
                        <span className="criteria-label">{label}{lowerIsBetter ? ' (moins cher)' : ''}</span>
                        <div className="criteria-track" role="meter" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
                          <div className={`criteria-fill ${value >= 70 ? 'bar-strong' : value >= 40 ? 'bar-medium' : 'bar-weak'}`} style={{ width: `${value}%` }} />
                        </div>
                        <span className="criteria-value">{value} %</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
