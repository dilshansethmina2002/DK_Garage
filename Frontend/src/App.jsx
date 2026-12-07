import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './Pages/Dashboard';
import JobDetails from './Pages/JobDetails';
import Login from './Login';
import JobCardsList from './Pages/JobCardsList';
import JobCardWorkspace from './Pages/JobCardWorkspace';
import Vehicles from './Pages/Vehicles';
import UserManagement from './Pages/UserManagement';
import VehicleHistory from './Pages/VehicleHistory';
import ValuationWorkspace from './Pages/ValuationWorkspace';
import ValuationsList from './Pages/ValuationsList';
import ReportsDashboard from './Pages/ReportDashbord';
import QuotationsList from './Pages/QuotationsList';
import QuotationWorkspace from './Pages/QuotationWorkspace';
import QuotationPrintView from './components/QuotationPrintView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route - Login at "/" */}
        <Route path="/" element={<Login />} />

        {/* Protected Routes - All nested routes require authentication */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/job-cards" element={<JobCardsList />} />
          <Route path="/job-cards/workspace" element={<JobCardWorkspace />} />
          <Route path="/job-cards/workspace/:jobId" element={<JobCardWorkspace />} />
          <Route path="/job/:jobId" element={<JobDetails />} />
          <Route path="/vehicles/history" element={<VehicleHistory />} />
          <Route path="/vehicles/history/:plateNumber" element={<VehicleHistory />} />
          <Route path="/inventory" element={<div className="p-8 font-bold text-xl">Inventory Coming Soon</div>} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/customers" element={<div className="p-8 font-bold text-xl">Customers Coming Soon</div>} />
          <Route path="/reports" element={<ReportsDashboard />} />
          <Route path="/finance" element={<div className="p-8 font-bold text-xl">Finance Coming Soon</div>} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/valuations" element={<ValuationsList />} />
          <Route path="/valuations/new" element={<ValuationWorkspace />} />
          <Route path="/valuations/workspace/:id" element={<ValuationWorkspace />} />
          <Route path="/quotations" element={<QuotationsList />} />
          <Route path="/quotations/workspace" element={<QuotationWorkspace />} />
          <Route path="/quotations/workspace/:id" element={<QuotationWorkspace />} />
          <Route path="/quotations/print/:id" element={<QuotationPrintView />} />
        </Route>

        {/* Catch-all: redirect unknown paths to Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;