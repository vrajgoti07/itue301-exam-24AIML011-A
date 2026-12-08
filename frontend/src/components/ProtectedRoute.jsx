// frontend/src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard component:
 * 1. Redirects unauthenticated visitors (no token) to "/".
 * 2. If an optional `role` prop is given and doesn't match the user's role, redirects to "/my-parcels".
 */
export default function ProtectedRoute({ children, role: requiredRole = null }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
