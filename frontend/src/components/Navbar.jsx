import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-nav">
      <div className="nav-container">
        <Link to="/" className="brand">
          VortexBank<span className="brand-dot">.</span>
        </Link>
        <ul className="nav-links">
          {user ? (
            <>
              <li className="nav-item">
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                  Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/transactions" className={({ isActive }) => isActive ? 'active' : ''}>
                  Transactions
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/transfer" className={({ isActive }) => isActive ? 'active' : ''}>
                  Transfer
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/deposit-withdraw" className={({ isActive }) => isActive ? 'active' : ''}>
                  ATM Portal
                </NavLink>
              </li>
              {isAdmin && (
                <li className="nav-item">
                  <NavLink to="/admin" className={({ isActive }) => isActive ? 'active' : ''}>
                    Admin Panel
                  </NavLink>
                </li>
              )}
              <li className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span className={`user-tag ${isAdmin ? 'admin' : ''}`}>
                  {isAdmin ? '🛡️ Admin: ' : '👤 '}
                  {user.name}
                </span>
                <button 
                  onClick={handleLogout} 
                  className="glass-btn" 
                  style={{ padding: '6px 12px', fontSize: '0.85rem', border: '1px solid rgba(244, 63, 94, 0.3)', background: 'rgba(244, 63, 94, 0.05)' }}
                >
                  Sign Out
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>
                  Sign In
                </NavLink>
              </li>
              <li className="nav-item">
                <Link to="/register" className="glass-btn primary" style={{ padding: '8px 16px', fontSize: '0.9rem', borderRadius: '10px' }}>
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
