import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../utils/format.js';
import FavoriteButton from '../components/FavoriteButton.jsx';
import CompareButton from '../components/CompareButton.jsx';
import PhoneVisual from '../components/PhoneVisual.jsx';

const SPECS = [
  ['Système', (p) => p.os],
  ['Année de sortie', (p) => p.release_year],
  ['Mémoire vive', (p) => p.ram_gb && `${p.ram_gb} Go`],
  ['Stockage', (p) => p.storage_gb && `${p.storage_gb} Go`],
  ['Batterie', (p) => p.battery_mah && `${p.battery_mah} mAh`],
  ['Appareil photo principal', (p) => p.main_camera_mp && `${p.main_camera_mp} MP`],
  ['Écran', (p) => p.screen_inches && `${p.screen_inches} pouces`],
  ['Taux de rafraîchissement', (p) => p.refresh_rate_hz && `${p.refresh_rate_hz} Hz`],
  ['5G', (p) => (p.has_5g ? 'Oui' : 'Non')],
];

export default function PhoneDetail() {
  const { id } = useParams();
  const [phone, setPhone] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getPhone(id).then(setPhone).catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <>
        <div className="alert alert-warning">{error}</div>
        <Link to="/phones">← Retour au catalogue</Link>
      </>
    );
  }
  if (!phone) return <p className="text-muted">Chargement…</p>;

  return (
    <>
      <Link to="/phones" className="d-inline-block mb-3">← Retour au catalogue</Link>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="row align-items-center">
            <div className="col-md-4 mb-3 mb-md-0">
              <PhoneVisual brand={phone.brand} os={phone.os} has_5g={phone.has_5g} large />
            </div>
            <div className="col-md-8 ps-md-4">
              <h2 className="h6 text-muted mb-1">{phone.brand}</h2>
              <h1 className="h2 fw-bold">{phone.model}</h1>
              <p className="display-6 text-primary fw-bold">{formatPrice(phone.price_tnd)}</p>
              <div className="d-flex flex-wrap gap-2">
                <FavoriteButton id={phone.id} withLabel />
                <CompareButton id={phone.id} />
              </div>
            </div>
          </div>
          <table className="table table-striped mt-3 mb-0">
            <tbody>
              {SPECS.map(([label, get]) => (
                <tr key={label}>
                  <th className="spec-label fw-normal w-50">{label}</th>
                  <td className="fw-semibold">{get(phone) || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
