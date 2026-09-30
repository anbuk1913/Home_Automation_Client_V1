import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoadingScreen from './components/LoadingScreen';

// User Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import OtpPage from './pages/OtpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ForgotOtpPage from './pages/ForgotOtpPage';
import DevicesPage from './pages/DevicesPage';
import RoomPage from './pages/RoomPage';
import TemperaturePage from './pages/TemperaturePage';
import ErrorPage from './pages/ErrorPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminRequestsPage from './pages/admin/AdminRequestsPage';
import AdminSingleUserPage from './pages/admin/AdminSingleUserPage';

import { api } from './services/api';

// Protected Route for Regular Users
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// Protected Route for Admin
const AdminProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;
    const checkAdminStatus = async () => {
      try {
        const res = await api.checkAdmin();
        if (isMounted) {
          setIsAdmin(!!res.authenticated);
        }
      } catch (err) {
        if (isMounted) {
          setIsAdmin(false);
        }
      }
    };

    checkAdminStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isAdmin === null) {
    return <LoadingScreen />;
  }

  if (!isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public User Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/otp" element={<OtpPage />} />
          <Route path="/forget-password" element={<ForgotPasswordPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/forget-password-otp" element={<ForgotOtpPage />} />
          <Route path="/forgot-password-otp" element={<ForgotOtpPage />} />
          <Route path="/temperature" element={<TemperaturePage />} />

          {/* Protected User Routes */}
          <Route
            path="/devices"
            element={
              <ProtectedRoute>
                <DevicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/devices/:roomId"
            element={
              <ProtectedRoute>
                <RoomPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute>
                <AdminUsersPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <AdminProtectedRoute>
                <AdminRequestsPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/user/:userId"
            element={
              <AdminProtectedRoute>
                <AdminSingleUserPage />
              </AdminProtectedRoute>
            }
          />

          {/* Error and Not Found */}
          <Route path="/error" element={<ErrorPage />} />
          <Route path="*" element={<ErrorPage errorCode={404} />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
