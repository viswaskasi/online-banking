import React from 'react';

const Notification = ({ message, type = 'info', onClose }) => {
  if (!message) return null;

  return (
    <div className={`alert-banner ${type}`}>
      <span className="alert-icon">
        {type === 'success' && '🟢'}
        {type === 'danger' && '🔴'}
        {type === 'warning' && '🟡'}
        {type === 'info' && '🔵'}
      </span>
      <div style={{ flex: 1 }}>{message}</div>
      {onClose && (
        <span className="alert-close" onClick={onClose}>
          ✕
        </span>
      )}
    </div>
  );
};

export default Notification;
