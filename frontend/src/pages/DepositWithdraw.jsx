import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Notification from '../components/Notification';
import Modal from '../components/Modal';

const DepositWithdraw = () => {
  const { accounts, refreshAccounts } = useAuth();

  const [activeTab, setActiveTab] = useState('deposit'); // deposit or withdraw
  const [formData, setFormData] = useState({
    accountNumber: '',
    amount: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Local warning message
  const [warningMessage, setWarningMessage] = useState('');
  
  // Confirmation Modal
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    refreshAccounts();
  }, []);

  // Pre-select account when accounts loaded
  useEffect(() => {
    if (accounts.length > 0 && !formData.accountNumber) {
      setFormData(prev => ({
        ...prev,
        accountNumber: accounts[0].accountNumber
      }));
    }
  }, [accounts]);

  // Real-time Validation for withdrawal
  useEffect(() => {
    const { accountNumber, amount } = formData;
    setWarningMessage('');

    if (activeTab === 'withdraw' && accountNumber && amount) {
      const selectedAccount = accounts.find(acc => acc.accountNumber === accountNumber);
      if (selectedAccount && Number(amount) > selectedAccount.balance) {
        setWarningMessage('Warning: Amount exceeds account balance.');
      }
    }
  }, [formData, activeTab, accounts]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSuccessMessage('');
    setErrorMessage('');
    // Clear amount and description when toggling tabs
    setFormData(prev => ({
      ...prev,
      amount: '',
      description: '',
    }));
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    const { accountNumber, amount } = formData;

    if (!accountNumber || !amount || Number(amount) <= 0) {
      setErrorMessage('Please provide a valid account and positive amount.');
      return;
    }

    if (activeTab === 'withdraw') {
      const selectedAccount = accounts.find(acc => acc.accountNumber === accountNumber);
      if (selectedAccount && Number(amount) > selectedAccount.balance) {
        setErrorMessage('Withdrawal aborted: Insufficient funds.');
        return;
      }
    }

    setErrorMessage('');
    setSuccessMessage('');
    setIsConfirmOpen(true);
  };

  const handleExecuteTransaction = async () => {
    setIsConfirmOpen(false);
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    const endpoint = activeTab === 'deposit' ? '/accounts/deposit' : '/accounts/withdraw';

    try {
      const response = await API.post(endpoint, {
        accountNumber: formData.accountNumber,
        amount: Number(formData.amount),
        description: formData.description || (activeTab === 'deposit' ? 'ATM Cash Deposit' : 'ATM Cash Withdrawal'),
      });

      if (response.data && response.data.status === 'success') {
        const actionWord = activeTab === 'deposit' ? 'deposited' : 'withdrawn';
        setSuccessMessage(`Successfully ${actionWord} ₹${Number(formData.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}!`);
        
        // Reset amount and description
        setFormData(prev => ({
          ...prev,
          amount: '',
          description: '',
        }));

        // Refresh balances
        await refreshAccounts();
      }
    } catch (err) {
      console.error('ATM Transaction failed:', err);
      setErrorMessage(err.response?.data?.message || 'Transaction processing failed.');
    } finally {
      setLoading(false);
    }
  };

  const selectedAccount = accounts.find(acc => acc.accountNumber === formData.accountNumber);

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
          <h1>ATM Portal</h1>
          <p className="page-subtitle">Simulate cash deposits and withdrawals</p>
        </div>
      </div>

      <Notification message={successMessage} type="success" onClose={() => setSuccessMessage('')} />
      <Notification message={errorMessage} type="danger" onClose={() => setErrorMessage('')} />
      
      {warningMessage && (
        <div className="info-box">
          <div className="info-box-icon">⚠️</div>
          <div className="info-box-content">
            <div className="info-box-title">ATM Validation Notice</div>
            <div>{warningMessage}</div>
          </div>
        </div>
      )}

      <div className="glass-card">
        {/* Toggle Tabs */}
        <div className="auth-tabs">
          <div 
            className={`auth-tab ${activeTab === 'deposit' ? 'active' : ''}`}
            onClick={() => handleTabChange('deposit')}
          >
            Cash Deposit
          </div>
          <div 
            className={`auth-tab ${activeTab === 'withdraw' ? 'active' : ''}`}
            onClick={() => handleTabChange('withdraw')}
          >
            Cash Withdrawal
          </div>
        </div>

        <form onSubmit={handleOpenConfirm}>
          {/* Account Selection */}
          <div className="form-group">
            <label className="form-label" htmlFor="accountNumber">Select Target Account</label>
            <select
              className="glass-input glass-select"
              id="accountNumber"
              name="accountNumber"
              value={formData.accountNumber}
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

          {/* Amount */}
          <div className="form-group">
            <label className="form-label" htmlFor="amount">Transaction Amount (₹)</label>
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
            <label className="form-label" htmlFor="description">
              Audit Description / Memo (Optional)
            </label>
            <input
              className="glass-input"
              type="text"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={activeTab === 'deposit' ? 'e.g. In-branch cash deposit' : 'e.g. ATM withdrawal at airport'}
              maxLength="50"
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className={`glass-btn ${activeTab === 'deposit' ? 'success' : 'danger'}`} 
            style={{ width: '100%', marginTop: '15px' }}
            disabled={loading || accounts.length === 0}
          >
            {loading ? 'Authorizing ATM Node...' : activeTab === 'deposit' ? 'Process Deposit' : 'Process Withdrawal'}
          </button>
        </form>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isConfirmOpen}
        title={activeTab === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdrawal'}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleExecuteTransaction}
        confirmText={activeTab === 'deposit' ? 'Execute Deposit' : 'Execute Withdrawal'}
        confirmType={activeTab === 'deposit' ? 'success' : 'danger'}
        cancelText="Cancel"
      >
        <div style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '15px', color: 'var(--text-secondary)' }}>
            Please authorize this manual ATM simulation. Transactions are recorded globally in the system audit logs.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '10px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>TARGET ACCOUNT</span>
              <strong>{selectedAccount?.accountType.toUpperCase()} - {formData.accountNumber}</strong>
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>TRANSACTION TYPE</span>
              <strong style={{ color: activeTab === 'deposit' ? '#10b981' : '#f43f5e', textTransform: 'uppercase' }}>
                {activeTab}
              </strong>
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>FUNDS COMMITTED</span>
              <strong style={{ fontSize: '1.2rem' }}>{formatCurrency(Number(formData.amount))}</strong>
            </div>
            
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block' }}>AUDIT LOG MEMO</span>
              <span>{formData.description || (activeTab === 'deposit' ? 'ATM Cash Deposit' : 'ATM Cash Withdrawal')}</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DepositWithdraw;
