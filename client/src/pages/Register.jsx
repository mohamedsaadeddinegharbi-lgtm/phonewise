import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthHero from '../components/AuthHero.jsx';

export default function Register() {
  const { isAuthenticated, handleLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/recommend" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Les deux mots de passe ne sont pas identiques');
      return;
    }
    setLoading(true);
    try {
      const data = await api.register({ username: form.username, password: form.password });
      handleLogin(data); // connecté directement après l'inscription
      navigate('/recommend', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row g-4 auth-wrapper align-items-stretch">
      <div className="col-lg-6 d-none d-lg-block">
        <AuthHero />
      </div>
      <div className="col-lg-6 d-flex align-items-center">
        <div className="card shadow-sm border-0 w-100">
          <div className="card-body p-4 p-md-5">
            <h1 className="h4 fw-bold mb-1">Créer un compte</h1>
            <p className="text-muted mb-4">Gratuit, en quelques secondes.</p>
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label" htmlFor="username">Nom d’utilisateur</label>
                <input id="username" className="form-control" autoComplete="username" value={form.username} onChange={update('username')} required minLength={3} maxLength={30} />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="password">Mot de passe</label>
                <input id="password" type="password" className="form-control" autoComplete="new-password" value={form.password} onChange={update('password')} required minLength={6} />
                <div className="form-text">6 caractères minimum.</div>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="confirm">Confirmation</label>
                <input id="confirm" type="password" className="form-control" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} required />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Création…' : 'Créer mon compte'}
              </button>
            </form>
            <p className="text-center small mt-3 mb-0">
              Déjà inscrit ? <Link to="/">Se connecter</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
