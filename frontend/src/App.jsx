import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import BackgroundGlow from './components/BackgroundGlow';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Transfer from './pages/Transfer';
import DepositWithdraw from './pages/DepositWithdraw';
import AdminDashboard from './pages/AdminDashboard';
import WelcomeSplash from './pages/WelcomeSplash';

// Route guards
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ marginTop: '10px', color: 'var(--text-secondary)' }}>Authenticating session...</p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ marginTop: '10px', color: 'var(--text-secondary)' }}>Verifying system privileges...</p>
      </div>
    );
  }
  return user && isAdmin ? children : <Navigate to="/dashboard" replace />;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    );
  }
  return !user ? children : <Navigate to="/dashboard" replace />;
};

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <BackgroundGlow />
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Initializing VortexBank Portal...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="app-layout">
        <BackgroundGlow />
        <Navbar />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 0' }}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />

            {/* Guest routes */}
            <Route 
              path="/login" 
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              } 
            />
            <Route 
              path="/register" 
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              } 
            />

            {/* Private user routes */}
            <Route 
              path="/welcome" 
              element={
                <PrivateRoute>
                  <WelcomeSplash />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/transactions" 
              element={
                <PrivateRoute>
                  <Transactions />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/transfer" 
              element={
                <PrivateRoute>
                  <Transfer />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/deposit-withdraw" 
              element={
                <PrivateRoute>
                  <DepositWithdraw />
                </PrivateRoute>
              } 
            />

            {/* Protected Admin routes */}
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } 
            />

            {/* Redirect fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
