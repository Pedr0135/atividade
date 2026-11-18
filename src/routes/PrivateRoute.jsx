import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { hasRoleAccess } from '../config/roles';

export default function PrivateRoute({ requiredRole = null }) {
  const { user, loading, role } = useAuthContext();

  if (loading) {
    return <div style={{ padding: '2rem', color: 'var(--color-text)' }}>Carregando sessão...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !hasRoleAccess(role, requiredRole)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
