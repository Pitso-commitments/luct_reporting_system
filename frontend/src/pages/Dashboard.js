import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect based on user role
  React.useEffect(() => {
    if (user) {
      switch (user.role) {
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'lecturer':
          navigate('/lecturer/dashboard');
          break;
        case 'prl':
          navigate('/prl/dashboard');
          break;
        case 'pl':
          navigate('/pl/dashboard');
          break;
        default:
          // Stay on generic dashboard
          break;
      }
    }
  }, [user, navigate]);

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-body text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Redirecting to your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;