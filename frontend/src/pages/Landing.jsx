import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { user } = useAuth();

  return (
    <>
      <div className="landing-bg-overlay" />
      <div className="glass-container fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <section className="landing-hero">
          <div className="hero-badge">
            <span>🛡️</span> Secured by Multi-Tier Transaction Verification Systems
          </div>
          <h1 className="hero-title">
            Seamless Wealth Management <span>Engineered for the Future</span>
          </h1>
          <p className="hero-subtitle">
            VortexBank delivers a secure, lightning-fast digital banking portal. Instantly manage checking and savings portfolios, perform real-time clearing transfers, and audit your financial statements with absolute transparency.
          </p>
          <div className="hero-ctas">
            {user ? (
              <Link to="/welcome" className="glass-btn primary">
                Enter Member Portal <span>→</span>
              </Link>
            ) : (
            <>
              <Link to="/login" className="glass-btn primary">
                Sign In to Member Portal
              </Link>
              <Link to="/register" className="glass-btn secondary">
                Open a Secure Account
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="features-grid">
        <div className="glass-card feature-card">
          <div className="feature-icon">🔒</div>
          <h3>Institutional-Grade Security</h3>
          <p>Your sessions are protected with cryptographically signed JSON Web Tokens (JWT) and passwords encrypted via multi-round bcrypt hashing.</p>
        </div>

        <div class="glass-card feature-card">
          <div className="feature-icon">📈</div>
          <h3>Real-Time Settlements</h3>
          <p>Execute instant deposits, withdrawals, and inter-account wire transfers with local balance reconciliation and no settlement transit delays.</p>
        </div>

        <div class="glass-card feature-card">
          <div className="feature-icon">🧾</div>
          <h3>Unified Statements & Activity</h3>
          <p>Access your complete history of transactions with advanced filtering, real-time account name verification, and searchable statement records.</p>
        </div>
      </section>
    </div>
    </>
  );
};

export default Landing;
