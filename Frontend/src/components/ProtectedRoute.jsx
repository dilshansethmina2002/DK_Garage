import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const isAuthenticated = () => {
    const token = localStorage.getItem('token'); // Change to your exact key if different (e.g., 'authToken' or 'user')
    if (!token) return false;

    try {
        // Check JWT expiry if token is a JWT
        const parts = token.split('.');
        if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            if (payload.exp && payload.exp * 1000 < Date.now()) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                return false;
            }
        }
        return true;
    } catch {
        return Boolean(token);
    }
};

const ProtectedRoute = ({ children }) => {
    const location = useLocation();

    if (!isAuthenticated()) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;