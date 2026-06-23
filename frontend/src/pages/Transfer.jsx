import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Notification from '../components/Notification';
import Modal from '../components/Modal';

const Transfer = () => {
  const { accounts, refreshAccounts } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    senderAccountNumber: '',
    receiverAccountNumber: '',
    amount: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Instant validation messages
  const [validationWarning, setValidationWarning] = useState('');
  
  // Confirmation Modal state
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    refreshAccounts();
  }, []);

  // Pre-fill sender account when accounts load if not already set
  useEffect(() => {
    if (accounts.length > 0 && !formData.senderAccountNumber) {
      setFormData(prev => ({
        ...prev,
        senderAccountNumber: accounts[0].accountNumber
      }));
    }
  }, [accounts]);

  // Instant Validation Hook
  useEffect(() => {
    const { senderAccountNumber, receiverAccountNumber, amount } = formData;
    setValidationWarning('');

    if (!senderAccountNumber) return;

    // 1. Same account check
    if (senderAccountNumber === receiverAccountNumber) {
      setValidationWarning('Sender and receiver accounts cannot be the same.');
      return;
    }

    // Find selected sender account details
    const selectedAccount = accounts.find(acc => acc.accountNumber === senderAccountNumber);
    if (!selectedAccount) return;

    // 2. Insufficient funds check
    if (amount && Number(amount) > selectedAccount.balance) {
      setValidationWarning('Warning: Insufficient funds in the selected account.');
      return;
    }

    // 3. High value transfer check
    if (amount && Number(amount) >= 50000) {
      setValidationWarning('⚠️ High-value transfer (₹50,000+) detected. A security review is required before proceeding.');
      return;
    }
  }, [formData, accounts]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleOpenConfirmation = (e) => {
    e.preventDefault();
    const { senderAccountNumber, receiverAccountNumber, amount } = formData;

    if (!senderAccountNumber || !receiverAccountNumber || !amount || Number(amount) <= 0) {
      setErrorMessage('Please fill in all required fields with valid values.');
      return;
    }

    const selectedAccount = accounts.find(acc => acc.accountNumber === senderAccountNumber);
    if (Number(amount) > selectedAccount.balance) {
      setErrorMessage('Transfer aborted: Insufficient funds.');
      return;
    }

    if (senderAccountNumber === receiverAccountNumber) {
      setErrorMessage('Transfer aborted: Source and destination accounts match.');
      return;
    }

    // Clear messages and open modal
    setErrorMessage('');
    setSuccessMessage('');
    setIsConfirmOpen(true);
  };

  const handleExecuteTransfer = async () => {
    setIsConfirmOpen(false);
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await API.post('/accounts/transfer', {
        senderAccountNumber: formData.senderAccountNumber,
        receiverAccountNumber: formData.receiverAccountNumber,
        amount: Number(formData.amount),
        description: formData.description,
      });

      if (response.data && response.data.status === 'success') {
        setSuccessMessage(`Successfully transferred ₹${Number(formData.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} to account ${formData.receiverAccountNumber}!`);
        // Reset amount and description
        setFormData(prev => ({
          ...prev,
          amount: '',
          description: '',
        }));
        // Refresh accounts to get updated balances
        await refreshAccounts();
      }
    } catch (err) {
      console.error('Transfer failed:', err);
      setErrorMessage(err.response?.data?.message || 'Transfer failed. Check if receiver account exists.');
    } finally {
      setLoading(false);
    }
  };

  const selectedSenderAccount = accounts.find(acc => acc.accountNumber === formData.senderAccountNumber);

  // Helper to format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <div className="glass-container fade-in" style={{ flex: 1, maxWidth: '600px' }}>
      <div className="page-header">
        <div className="page-title-section">
          <h1>Transfer Funds</h1>
          <p className="page-subtitle">Send secure wire transfers between Vortex accounts</p>
        </div>
      </div>

      <Notification message={successMessage} type="success" onClose={() => setSuccessMessage('')} />
      <Notification message={errorMessage} type="danger" onClose={() => setErrorMessage('')} />
      
      {validationWarning && (
        <div className="info-box">
          <div className="info-box-icon">⚠️</div>
          <div className="info-box-content">
            <div className="info-box-title">Validation Notice</div>
            <div>{validationWarning}</div>
          </div>
        </div>
      )}

      <div className="glass-card">
        <form onSubmit={handleOpenConfirmation}>
          {/* Sender Account */}
          <div className="form-group">
            <label className="form-label" htmlFor="senderAccountNumber">Source Account</label>
            <select
              className="glass-input glass-select"
              id="senderAccountNumber"
              name="senderAccountNumber"
              value={formData.senderAccountNumber}
              onChange={handleChange}
              disabled={loading}
              required
            >
              {accounts.map(acc => (
                <option key={acc._id} value={acc.accountNumber}>
                  {acc.accountType.toUpperCase()} - {acc.accountNumber} ({formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </div>

          {/* Receiver Account Number */}
          <div className="form-group">
            <label className="form-label" htmlFor="receiverAccountNumber">Receiver Account Number (10 digits)</label>
            <input
              className="glass-input"
              type="text"
              id="receiverAccountNumber"
              name="receiverAccountNumber"
              value={formData.receiverAccountNumber}
              onChange={handleChange}
              placeholder="e.g. 1048593847"
              maxLength="10"
              pattern="\d{10}"
              title="Please enter a valid 10-digit account number"
              disabled={loading}
              required
            />
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label" htmlFor="amount">Transfer Amount (₹)</label>
            <input
              className="glass-input"
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              disabled={loading}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="description">Memo / Description (Optional)</label>
            <input
              className="glass-input"
              type="text"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Rent, Groceries, Utilities..."
              maxLength="50"
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="glass-btn primary" 
            style={{ width: '100%', marginTop: '15px' }}
            disabled={loading || accounts.length === 0}
          >
            {loading ? 'Processing Transfer...' : 'Initiate Transfer'}
          </button>
        </form>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isConfirmOpen}
        title="Confirm Wire Transfer"
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleExecuteTransfer}
        confirmText="Execute Transfer"
        confirmType={Number(formData.amount) >= 50000 ? "danger" : "primary"}
        cancelText="Cancel"
      >
        <div style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '15px', color: 'var(--text-secondary)' }}>
            Please review the details below. Once authorized, wire transfers are finalized instantly and cannot be reversed.
          </p>
          
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '10px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>FROM ACCOUNT ({selectedSenderAccount?.accountType})</span>
              <strong style={{ fontFamily: 'monospace' }}>{formData.senderAccountNumber}</strong>
            </div>
            
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>TO ACCOUNT (Recipient)</span>
              <strong style={{ fontFamily: 'monospace' }}>{formData.receiverAccountNumber}</strong>
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>TRANSFER AMOUNT</span>
              <strong style={{ color: 'var(--secondary)', fontSize: '1.2rem' }}>{formatCurrency(Number(formData.amount))}</strong>
            </div>

            {formData.description && (
              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>MEMO</span>
                <span>{formData.description}</span>
              </div>
            )}
          </div>

          {Number(formData.amount) >= 50000 && (
            <div className="alert-banner warning" style={{ marginTop: '15px', marginBottom: 0, fontSize: '0.85rem' }}>
              <span>⚠️</span>
              <div>
                <strong>High-value transaction warning:</strong> Under financial regulations, transfers exceeding ₹50,000 require manual auditing and might be flagged by automated threat protection models.
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Transfer;
