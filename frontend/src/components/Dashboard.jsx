import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="construction-icon">
          🚧
        </div>
        <h1>Site Under Construction</h1>
        <p className="welcome-message">
          Welcome, <strong>{user.name}</strong>!
        </p>
        <p className="info-text">
          We're working hard to bring you an amazing experience. This site is currently under development and will be available soon.
        </p>
        <div className="user-info">
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Not specified'}</p>
          <p><strong>Account Type:</strong> {user.authProvider === 'google' ? 'Google Account' : 'Email Account'}</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
