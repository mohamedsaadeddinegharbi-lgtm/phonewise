// Barre de navigation responsive : sur petit écran, les liens se replient derrière un bouton « menu ».
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

// Lien actif en gras (comme demandé dans le TP7)
const linkStyle = ({ isActive }) => ({ fontWeight: isActive ? 'bold' : 'normal' });

const LINKS = [
  { to: '/recommend', label: 'Recommandation' },
  { to: '/phones', label: 'Catalogue', end: true },
  { to: '/compare', label: 'Comparer' },
  { to: '/favorites', label: 'Mes favoris' },
];

export default function NavBar({ isAuthenticated, isAdmin, username, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-lg pw-navbar sticky-top">
      <div className="container">
        <Link className="pw-logo navbar-brand" to={isAuthenticated ? '/recommend' : '/'} onClick={close}>
          <span className="pw-logo-mark" aria-hidden="true">P</span>
          PhoneWise
        </Link>
        <button
          type="button"
          className="navbar-toggler"
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label="Ouvrir le menu"
          onClick={() => setOpen(!open)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div id="main-nav" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto gap-lg-1 mt-2 mt-lg-0">
            {isAuthenticated && LINKS.map((l) => (
              <li className="nav-item" key={l.to}>
                <NavLink className="nav-link" to={l.to} end={l.end} style={linkStyle} onClick={close}>{l.label}</NavLink>
              </li>
            ))}
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin" style={linkStyle} onClick={close}>Administration</NavLink>
              </li>
            )}
          </ul>
          <div className="d-flex align-items-center gap-2 py-2 py-lg-0">
            {isAuthenticated ? (
              <>
                <span className="pw-avatar" aria-hidden="true">{username?.[0]}</span>
                <span className="small fw-semibold">
                  {username}{isAdmin && <span className="badge bg-warning text-dark ms-2">admin</span>}
                </span>
                <button type="button" className="btn btn-outline-secondary btn-sm ms-2" onClick={() => { close(); onLogout(); }}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <NavLink className="btn btn-link btn-sm text-decoration-none" to="/" end onClick={close}>Connexion</NavLink>
                <NavLink className="btn btn-primary btn-sm" to="/register" onClick={close}>Créer un compte</NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
