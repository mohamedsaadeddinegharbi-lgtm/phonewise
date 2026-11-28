import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from './NavBar.jsx';
import CompareBar from './CompareBar.jsx';

export default function Layout() {
  const { isAuthenticated, isAdmin, user, handleLogout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    handleLogout();
    navigate('/');
  };

  return (
    <>
      <NavBar
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        username={user?.username}
        onLogout={onLogout}
      />
      <main className="container py-4">
        {/* Outlet affiche la page enfant : la barre de navigation reste visible partout */}
        <Outlet />
      </main>
      <footer className="pw-footer mt-auto">
        <div className="container py-3 d-flex flex-wrap justify-content-between gap-2">
          <span>© {new Date().getFullYear()} PhoneWise · aide au choix de smartphone</span>
          <span>Prix indicatifs en dinars tunisiens (DT)</span>
        </div>
      </footer>
      {isAuthenticated && <CompareBar />}
    </>
  );
}
