import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import Therapists from './pages/Therapists';
import TherapistAnalytics from './pages/TherapistAnalytics';
import LegalPages from './pages/LegalPages';
import Announcements from './pages/Announcements';
import Customers from './pages/Customers';
import Specialities from './pages/Specialities';
import Enquiries from './pages/Enquiries';
import Plans from './pages/Plans';
import Profile from './pages/Profile';
import SeoManagement from './pages/SeoManagement';
import BlogManagement from './pages/BlogManagement';
import IndexNowManagement from './pages/IndexNowManagement';
import InvoiceGenerator from './pages/InvoiceGenerator';
import ClientSessions from './pages/ClientSessions';
import Reports from './pages/Reports';

// Protected Route Guard
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('neuravia_admin_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="reports" element={<Reports />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="therapists" element={<Therapists />} />
          <Route path="therapists/:id/analytics" element={<TherapistAnalytics />} />
          <Route path="specialities" element={<Specialities />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="plans" element={<Plans />} />
          <Route path="legal" element={<LegalPages />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="customers" element={<Customers />} />
          <Route path="profile" element={<Profile />} />
          <Route path="seo" element={<SeoManagement />} />
          <Route path="blogs" element={<BlogManagement />} />
          <Route path="indexnow" element={<IndexNowManagement />} />
          <Route path="invoices" element={<InvoiceGenerator />} />
          <Route path="client-sessions" element={<ClientSessions />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
