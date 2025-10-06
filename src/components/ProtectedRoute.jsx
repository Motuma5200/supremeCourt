import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div style={{padding:20}}>Checking authentication...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
