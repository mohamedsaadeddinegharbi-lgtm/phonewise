// Une seule page pour l'ajout (/admin/new) et la modification (/admin/edit/:id).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import PhoneForm from '../components/PhoneForm.jsx';

export default function PhoneEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [brands, setBrands] = useState([]);
  const [phone, setPhone] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getBrands().then(setBrands).catch((err) => setError(err.message));
    if (isEdit) api.getPhone(id).then(setPhone).catch((err) => setError(err.message));
  }, [id, isEdit]);

  const handleSubmit = async (data) => {
    setError('');
    try {
      if (isEdit) await api.updatePhone(id, data);
      else await api.createPhone(data);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  const ready = brands.length > 0 && (!isEdit || phone);

  return (
    <>
      <Link to="/admin" className="d-inline-block mb-3">← Retour à l’administration</Link>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h1 className="h4 fw-bold mb-3">{isEdit ? 'Modifier un smartphone' : 'Ajouter un smartphone'}</h1>
          {error && <div className="alert alert-danger">{error}</div>}
          {ready ? (
            <PhoneForm
              initial={phone}
              brands={brands}
              onSubmit={handleSubmit}
              submitLabel={isEdit ? 'Enregistrer les modifications' : 'Ajouter'}
            />
          ) : (
            !error && <p className="text-muted">Chargement…</p>
          )}
        </div>
      </div>
    </>
  );
}
