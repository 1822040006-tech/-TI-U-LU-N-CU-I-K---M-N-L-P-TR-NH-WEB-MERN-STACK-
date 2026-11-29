import { Navigate } from 'react-router-dom';
import useAuth from '../context/useAuth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/courses" replace />;
  }

  return children;
}