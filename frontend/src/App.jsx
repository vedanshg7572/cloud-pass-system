import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

// Layout Wrappers
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Route Guards
import ProtectedRoute from './components/ui/ProtectedRoute.jsx';
import AdminRoute from './components/ui/AdminRoute.jsx';

// Pages - Public
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

// Pages - Passenger Protected
import Dashboard from './pages/Dashboard.jsx';
import ApplyPass from './pages/ApplyPass.jsx';
import MyPass from './pages/MyPass.jsx';
import RenewPass from './pages/RenewPass.jsx';
import Profile from './pages/Profile.jsx';

// Pages - Admin Protected
import AdminDashboard from './pages/AdminDashboard.jsx';

export const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Passenger Protected Dashboard Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="apply-pass" element={<ApplyPass />} />
            <Route path="my-pass" element={<MyPass />} />
            <Route path="renew-pass" element={<RenewPass />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Admin Protected Dashboard Layout */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <DashboardLayout />
              </AdminRoute>
            }
          >
            {/* Redirect /admin to /admin/dashboard */}
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="applications" element={<AdminDashboard />} />
            {/* Admin profile is accessible under dashboard layout */}
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* 404 handler */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
