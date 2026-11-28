// Si l'utilisateur n'est pas connecté : redirection vers la connexion en mémorisant la page demandée.
// adminOnly : en plus, l'utilisateur doit avoir le rôle admin.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/phones" replace />;
  }
  return children;
}
