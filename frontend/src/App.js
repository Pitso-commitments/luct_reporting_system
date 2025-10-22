import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import GuestDashboard from './pages/GuestDashboard';
import Dashboard from './pages/Dashboard';
import StudentDashboard from './components/student/StudentDashboard';
import LecturerDashboard from './components/lecturer/LecturerDashboard';
import PRLDashboard from './components/prl/PRLDashboard';
import PLDashboard from './components/pl/PLDashboard';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/" />;
};

const RoleBasedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<GuestDashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Main Dashboard Route */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              {/* Role-specific Dashboard Routes */}
              <Route path="/student/dashboard" element={
                <RoleBasedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </RoleBasedRoute>
              } />
              
              <Route path="/lecturer/dashboard" element={
                <RoleBasedRoute allowedRoles={['lecturer']}>
                  <LecturerDashboard />
                </RoleBasedRoute>
              } />
              
              <Route path="/prl/dashboard" element={
                <RoleBasedRoute allowedRoles={['prl']}>
                  <PRLDashboard />
                </RoleBasedRoute>
              } />
              
              <Route path="/pl/dashboard" element={
                <RoleBasedRoute allowedRoles={['pl']}>
                  <PLDashboard />
                </RoleBasedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;