import { Link, NavLink } from 'react-router-dom';

const linkStyle = ({ isActive }) => ({ fontWeight: isActive ? 'bold' : 'normal' });

export default function NavBar({ isAuthenticated, isAdmin, username, onLogout }) {
  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" to={isAuthenticated ? '/phones' : '/'}>
          📱 PhoneWise
        </Link>
        <ul className="navbar-nav me-auto">
          {isAuthenticated && (
            <>
              <li className="nav-item">
                <NavLink className="nav-link" to="/recommend" style={linkStyle}>Recommandation</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/phones" style={linkStyle}>Catalogue</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/compare" style={linkStyle}>Comparer</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/favorites" style={linkStyle}>Mes favoris</NavLink>
              </li>
            </>
          )}
          {isAdmin && (
            <li className="nav-item">
              <NavLink className="nav-link" to="/admin" style={linkStyle} end>Administration</NavLink>
            </li>
          )}
        </ul>
        <div className="d-flex align-items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="navbar-text text-light small">
                {username}{isAdmin && <span className="badge bg-warning text-dark ms-2">admin</span>}
              </span>
              <button type="button" className="btn btn-outline-light btn-sm" onClick={onLogout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink className="nav-link text-light" to="/" style={linkStyle} end>Connexion</NavLink>
              <NavLink className="btn btn-primary btn-sm" to="/register">Créer un compte</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
