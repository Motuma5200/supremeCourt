import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// Example authentication check function
const isAuthenticated = () => {
    // Replace with your actual authentication logic
    return !!localStorage.getItem('authToken');
};

const ProtectedRoute = () => {
    return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;