// Administration du catalogue : indicateurs, recherche, et actions modifier / supprimer.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../utils/format.js';
import PhoneThumb from '../components/PhoneThumb.jsx';
import Loader from '../components/Loader.jsx';

export default function Admin() {
  const [phones, setPhones] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const load = () => api.getPhones().then(setPhones).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (phone) => {
    if (!window.confirm(`Supprimer « ${phone.brand} ${phone.model} » ?`)) return;
    try {
      await api.deletePhone(phone.id);
      setMessage(`${phone.model} a été supprimé.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  // Indicateurs calculés à partir de la liste
  const stats = useMemo(() => {
    if (!phones || phones.length === 0) return null;
    const prices = phones.map((p) => Number(p.price_tnd));
    return {
      total: phones.length,
      brands: new Set(phones.map((p) => p.brand)).size,
      android: phones.filter((p) => p.os === 'Android').length,
      ios: phones.filter((p) => p.os === 'iOS').length,
      avgPrice: prices.reduce((s, x) => s + x, 0) / prices.length,
      fiveG: phones.filter((p) => p.has_5g).length,
    };
  }, [phones]);

  const visible = (phones || []).filter((p) =>
    `${p.brand} ${p.model}`.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div className="page-header mb-0">
          <h1 className="h3">Administration du catalogue</h1>
          <p>Gérez les smartphones proposés aux utilisateurs.</p>
        </div>
        <Link to="/admin/new" className="btn btn-primary">+ Ajouter un smartphone</Link>
      </div>

      {stats && (
        <div className="row g-3 mb-4">
          {[
            ['Smartphones', stats.total],
            ['Marques', stats.brands],
            ['Android / iOS', `${stats.android} / ${stats.ios}`],
            ['Compatibles 5G', stats.fiveG],
            ['Prix moyen', formatPrice(stats.avgPrice)],
          ].map(([label, value]) => (
            <div className="col-6 col-md" key={label}>
              <div className="card border-0 shadow-sm stat-tile h-100">
                <div className="card-body">
                  <div className="stat-label">{label}</div>
                  <div className="stat-value">{value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card border-0 shadow-sm">
        <div className="card-body pb-0">
          <input
            className="form-control mb-3"
            placeholder="Filtrer par marque ou modèle…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filtrer la liste"
          />
        </div>
        {!phones ? <div className="px-3"><Loader /></div> : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 admin-table">
              <thead>
                <tr>
                  <th>Modèle</th>
                  <th>Système</th>
                  <th className="text-end">Prix</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <PhoneThumb {...p} size={44} />
                        <div>
                          <div className="fw-semibold">{p.model}</div>
                          <div className="small text-muted">{p.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${p.os === 'iOS' ? 'bg-dark' : 'bg-success-subtle text-success-emphasis'}`}>{p.os}</span>
                      {Boolean(p.has_5g) && <span className="badge bg-info-subtle text-info-emphasis ms-1">5G</span>}
                    </td>
                    <td className="text-end fw-semibold">{formatPrice(p.price_tnd)}</td>
                    <td className="text-end text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-secondary me-2" onClick={() => navigate(`/admin/edit/${p.id}`)}>
                        Modifier
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p)}>
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr><td colSpan="4" className="text-center text-muted py-4">Aucun smartphone ne correspond à « {search} ».</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
