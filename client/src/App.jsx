// Routage : le routeur est créé en dehors du composant pour ne pas être recréé à chaque rendu.
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Phones from './pages/Phones.jsx';
import Recommend from './pages/Recommend.jsx';
import PhoneDetail from './pages/PhoneDetail.jsx';
import Admin from './pages/Admin.jsx';
import PhoneEditor from './pages/PhoneEditor.jsx';
import NotFound from './pages/NotFound.jsx';
import Compare from './pages/Compare.jsx';
import Favorites from './pages/Favorites.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Login /> }, // la page de connexion est la première page
      { path: 'register', element: <Register /> },
      { path: 'recommend', element: <ProtectedRoute><Recommend /></ProtectedRoute> },
      { path: 'phones', element: <ProtectedRoute><Phones /></ProtectedRoute> },
      { path: 'phones/:id', element: <ProtectedRoute><PhoneDetail /></ProtectedRoute> },
      { path: 'compare', element: <ProtectedRoute><Compare /></ProtectedRoute> },
      { path: 'favorites', element: <ProtectedRoute><Favorites /></ProtectedRoute> },
      { path: 'admin', element: <ProtectedRoute adminOnly><Admin /></ProtectedRoute> },
      { path: 'admin/new', element: <ProtectedRoute adminOnly><PhoneEditor /></ProtectedRoute> },
      { path: 'admin/edit/:id', element: <ProtectedRoute adminOnly><PhoneEditor /></ProtectedRoute> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
