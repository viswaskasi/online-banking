import React from 'react';

const Modal = ({ 
  isOpen, 
  title, 
  onClose, 
  onConfirm, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel', 
  confirmType = 'primary', // primary, success, danger, etc.
  children 
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content glass-card" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body" style={{ margin: '15px 0' }}>
          {children}
        </div>
        
        <div className="modal-actions">
          <button className="glass-btn secondary" onClick={onClose}>
            {cancelText}
          </button>
          <button className={`glass-btn ${confirmType}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
