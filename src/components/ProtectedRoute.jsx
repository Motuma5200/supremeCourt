import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.jsx';

// roles: optional array of allowed roles, e.g. ['admin','librarian']
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div style={{ padding: 20 }}>Checking authentication...</div>;
  if (!user) {
    // not logged in -> redirect to login and preserve intended destination
    return <Navigate to="/login" replace state={{ redirectTo: location.pathname }} />;
  }

  if (roles && Array.isArray(roles) && roles.length > 0) {
    const role = user.role || (user.raw && user.raw.role) || 'user';
    if (!roles.includes(role)) {
      // logged in but not authorized -> redirect to home with message
      return <Navigate to="/" replace state={{ authMessage: 'You are not authorized to access that page.' }} />;
    }
  }

  return children;
}
