import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import LenderDashboard from './pages/lender/LenderDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import BorrowerDashboard from './pages/borrower/BorrowerDashboard';
import LoanApply from './pages/borrower/LoanApply';
import LoanHealth from './pages/borrower/LoanHealth';
import Profile from './pages/Profile';
import { useAuth } from './components/auth/AuthContext';

function RequireRole({ children, allow }) {
  const { role } = useAuth();
  if (!role) return <Navigate to="/login" replace />;
  if (!allow.includes(role)) return <Navigate to="/login" replace />;
  return children;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/lender/dashboard" element={
        <RequireRole allow={['Lender']}><LenderDashboard /></RequireRole>
      } />
      <Route path="/admin/dashboard" element={
        <RequireRole allow={['Admin']}><AdminDashboard /></RequireRole>
      } />
      <Route path="/borrower/dashboard" element={
        <RequireRole allow={['Borrower']}><BorrowerDashboard /></RequireRole>
      } />
      <Route path="/borrower/apply" element={
        <RequireRole allow={['Borrower']}><LoanApply /></RequireRole>
      } />
      <Route path="/borrower/health" element={
        <RequireRole allow={['Borrower']}><LoanHealth /></RequireRole>
      } />
      <Route path="/profile" element={
        <RequireRole allow={['Borrower','Lender','Admin']}><Profile /></RequireRole>
      } />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}