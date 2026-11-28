// Comparateur : 2 ou 3 téléphones côte à côte, caractéristique par caractéristique.
// Les identifiants sont lus dans l'URL (/compare?ids=3,7,12) : la comparaison est partageable.
// Pour chaque ligne, la meilleure valeur est surlignée.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice, resolutionLabel } from '../utils/format.js';
import { bestIndexes } from '../utils/compare.js';
import { useCompare } from '../context/CompareContext.jsx';
import Loader from '../components/Loader.jsx';
import PhoneThumb from '../components/PhoneThumb.jsx';

// [libellé, valeur brute, affichage, règle « meilleur »]
const ROWS = [
  ['Prix', (p) => p.price_tnd, (p) => formatPrice(p.price_tnd), 'min'],
  ['Système', (p) => p.os, (p) => p.os, null],
  ['Année de sortie', (p) => p.release_year, (p) => p.release_year, 'max'],
  ['Mémoire vive', (p) => p.ram_gb, (p) => p.ram_gb && `${p.ram_gb} Go`, 'max'],
  ['Stockage', (p) => p.storage_gb, (p) => p.storage_gb && `${p.storage_gb} Go`, 'max'],
  ['Batterie', (p) => p.battery_mah, (p) => p.battery_mah && `${p.battery_mah} mAh`, 'max'],
  ['Appareil photo', (p) => p.main_camera_mp, (p) => p.main_camera_mp && `${p.main_camera_mp} MP`, 'max'],
  ['Écran', (p) => p.screen_inches, (p) => p.screen_inches && `${p.screen_inches} pouces`, 'max'],
  ['Définition', (p) => ['HD', 'FHD', 'QHD'].indexOf(p.screen_resolution) + 1 || null, (p) => resolutionLabel(p.screen_resolution), 'max'],
  ['Rafraîchissement', (p) => p.refresh_rate_hz, (p) => p.refresh_rate_hz && `${p.refresh_rate_hz} Hz`, 'max'],
  ['5G', (p) => Boolean(p.has_5g), (p) => (p.has_5g ? 'Oui' : 'Non'), 'true'],
];

export default function Compare() {
  const [params] = useSearchParams();
  const ids = params.get('ids') || '';
  const { toggle, isSelected } = useCompare();
  const navigate = useNavigate();
  const [phones, setPhones] = useState(null);

  // Retirer un téléphone : on met à jour la sélection ET l'adresse de la page
  const removePhone = (id) => {
    if (isSelected(id)) toggle(id);
    const rest = phones.map((p) => p.id).filter((x) => x !== id);
    navigate(`/compare?ids=${rest.join(',')}`, { replace: true });
  };

  useEffect(() => {
    let cancelled = false; // évite qu'une ancienne réponse écrase une plus récente
    setPhones(null);
    if (!ids) { setPhones([]); return undefined; }
    api.getPhones({ ids })
      .then((list) => {
        if (cancelled) return;
        // On garde l'ordre choisi par l'utilisateur
        const order = ids.split(',').map((x) => Number(x.trim()));
        setPhones([...list].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)));
      })
      .catch(() => { if (!cancelled) setPhones([]); }); // ids mal formés (400) : même message que « pas assez de téléphones »
    return () => { cancelled = true; };
  }, [ids]);

  if (!phones) return <Loader />;

  if (phones.length < 2) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body text-center p-5">
          <div className="display-5 mb-3" aria-hidden="true">⚖️</div>
          <p className="alert alert-warning d-inline-block">Sélectionnez au moins 2 téléphones à comparer.</p>
          <div><Link to="/phones" className="btn btn-primary">Aller au catalogue</Link></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end mb-3 gap-2">
        <div className="page-header mb-0">
          <h1 className="h3">Comparateur</h1>
          <p>La meilleure valeur de chaque ligne est mise en évidence.</p>
        </div>
        <Link to="/phones" className="btn btn-outline-primary btn-sm">+ Ajouter depuis le catalogue</Link>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0 compare-table">
            <thead>
              <tr>
                <th scope="col" className="w-25"><span className="visually-hidden">Caractéristique</span></th>
                {phones.map((p) => (
                  <th scope="col" key={p.id} className="text-center">
                    <div className="d-flex justify-content-center mb-2"><PhoneThumb {...p} size={96} /></div>
                    <div className="small text-muted fw-normal">{p.brand}</div>
                    <Link to={`/phones/${p.id}`} className="fw-bold text-decoration-none">{p.model}</Link>
                    <div>
                      <button type="button" className="btn btn-link btn-sm text-muted p-0" onClick={() => removePhone(p.id)}>
                        retirer
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, raw, show, better]) => {
                const best = better ? bestIndexes(phones.map(raw), better) : [];
                return (
                  <tr key={label}>
                    <th scope="row" className="spec-label fw-normal">{label}</th>
                    {phones.map((p, i) => (
                      <td key={p.id} className={`text-center ${best.includes(i) ? 'table-success fw-bold' : ''}`}>
                        {show(p) || '—'}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
