import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthHero from '../components/AuthHero.jsx';

export default function Login() {
  const { isAuthenticated, handleLogin, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Après connexion : retour à la page demandée avant la redirection, sinon la recommandation
  const redirectTo = location.state?.from || '/recommend';

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login(form);
      handleLogin(data);
      navigate(redirectTo, { replace: true });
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
            <h2 className="h4 fw-bold mb-1">Bienvenue sur PhoneWise</h2>
            <p className="text-muted mb-4">Connectez-vous pour trouver le smartphone adapté à votre budget et à vos besoins.</p>
            {sessionMessage && !error && <div className="alert alert-warning py-2" role="status">{sessionMessage}</div>}
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label" htmlFor="username">Nom d’utilisateur</label>
                <input
                  id="username"
                  className="form-control"
                  autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
            <p className="text-center small mt-3 mb-0">
              Pas encore de compte ? <Link to="/register">Créer un compte</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
