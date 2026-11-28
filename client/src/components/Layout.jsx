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
      {isAuthenticated && <CompareBar />}
    </>
  );
}
