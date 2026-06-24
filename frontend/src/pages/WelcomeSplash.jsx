import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const WelcomeSplash = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  // Checkpoints for progress logs
  const checkpoints = [
    { threshold: 0, message: "🔐 Initiating secure handshake..." },
    { threshold: 20, message: "🔑 Handshake verified. Authenticating session..." },
    { threshold: 45, message: "⚡ Loading secure ledgers and account balances..." },
    { threshold: 70, message: "🏛️ Connecting to Vortex core vault database..." },
    { threshold: 90, message: "🛡️ Access granted. Preparing dashboard portals..." }
  ];

  useEffect(() => {
    // Fast but visible increment intervals
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        
        const nextProgress = prev + 1;

        // Check if we hit any log threshold
        const newLog = checkpoints.find(c => c.threshold === nextProgress);
        if (newLog) {
          setLogs(currentLogs => [...currentLogs, newLog.message]);
        }

        return nextProgress;
      });
    }, 28); // 100 steps * 28ms = 2.8 seconds total duration

    // Initial log
    setLogs([checkpoints[0].message]);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const timeout = setTimeout(() => {
        navigate('/dashboard');
      }, 500); // Small delay at 100% for user satisfaction before navigating
      return () => clearTimeout(timeout);
    }
  }, [progress, navigate]);

  return (
    <>
      <div className="splash-bg-overlay" />
      <div className="splash-wrapper fade-in">
        <div className="glass-card splash-card" style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', background: 'rgba(15, 23, 42, 0.45)' }}>
          <h1 className="splash-title">Welcome back, {user?.name || 'Member'}</h1>
          <p className="splash-subtitle">Establishing connection to VortexBank Secure Vaults</p>

          <div className="progress-container">
            <div className="progress-header">
              <span>Security Status</span>
              <span>{progress}%</span>
            </div>
            
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <div className="checkpoint-logs">
            {logs.slice(-3).map((log, index) => (
              <div key={index} className="checkpoint-line">
                <span className="checkpoint-bullet">▶</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default WelcomeSplash;
