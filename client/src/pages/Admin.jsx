import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../utils/format.js';

export default function Admin() {
  const [phones, setPhones] = useState([]);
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

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="page-header mb-0">
          <h1 className="h3">Administration du catalogue</h1>
          <p>{phones.length} smartphone(s) au catalogue</p>
        </div>
        <Link to="/admin/new" className="btn btn-primary">+ Ajouter un smartphone</Link>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Marque</th>
                <th>Modèle</th>
                <th>Système</th>
                <th className="text-end">Prix</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {phones.map((p) => (
                <tr key={p.id}>
                  <td>{p.brand}</td>
                  <td className="fw-semibold">{p.model}</td>
                  <td>{p.os}</td>
                  <td className="text-end">{formatPrice(p.price_tnd)}</td>
                  <td className="text-end">
                    <button type="button" className="btn btn-sm btn-outline-secondary me-2" onClick={() => navigate(`/admin/edit/${p.id}`)}>
                      Modifier
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
