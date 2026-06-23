import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Notification from '../components/Notification';
import Modal from '../components/Modal';

const Dashboard = () => {
  const { user, accounts, refreshAccounts, openNewAccount } = useAuth();
  
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [apiError, setApiError] = useState('');
  
  // Account opening states
  const [isOpeningAccount, setIsOpeningAccount] = useState(false);
  const [newAccountType, setNewAccountType] = useState('savings');
  const [openAccountSuccess, setOpenAccountSuccess] = useState('');
  const [openAccountError, setOpenAccountError] = useState('');

  // Fetch recent transactions on mount
  const fetchRecentTransactions = async () => {
    try {
      setLoadingTransactions(true);
      const response = await API.get('/transactions/history');
      if (response.data && response.data.status === 'success') {
        // Take first 5 transactions
        setRecentTransactions(response.data.data.transactions.slice(0, 5));
      }
    } catch (err) {
      console.error('Failed to load transaction history:', err);
      setApiError('Unable to load recent transactions.');
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    refreshAccounts();
    fetchRecentTransactions();
  }, []);

  const handleOpenAccount = async () => {
    setIsOpeningAccount(false);
    setOpenAccountSuccess('');
    setOpenAccountError('');

    const res = await openNewAccount(newAccountType);
    if (res.success) {
      setOpenAccountSuccess(`Successfully opened a new ${newAccountType} account: ${res.account.accountNumber}`);
      fetchRecentTransactions(); // Refresh logs if default transactions are made
    } else {
      setOpenAccountError(res.message);
    }
  };

  // Helper to format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Helper to format date
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Helper to get transaction details (relative to user's accounts)
  const getTransactionDetails = (tx) => {
    const userAccountNumbers = accounts.map(acc => acc.accountNumber);
    const isSender = tx.senderAccount && userAccountNumbers.includes(tx.senderAccount.accountNumber);
    const isReceiver = tx.receiverAccount && userAccountNumbers.includes(tx.receiverAccount.accountNumber);

    if (tx.type === 'deposit') {
      return {
        label: 'Deposit',
        badgeClass: 'deposit',
        desc: tx.description || 'Cash Deposit',
        flow: '+',
        amountColor: '#10b981',
      };
    } else if (tx.type === 'withdraw') {
      return {
        label: 'Withdrawal',
        badgeClass: 'withdraw',
        desc: tx.description || 'ATM Cash Withdrawal',
        flow: '-',
        amountColor: '#f43f5e',
      };
    } else if (tx.type === 'transfer') {
      if (isSender && isReceiver) {
        // Transfer between self accounts
        return {
          label: 'Self Transfer',
          badgeClass: 'transfer',
          desc: `Self Transfer (${tx.senderAccount.accountType} → ${tx.receiverAccount.accountType})`,
          flow: '⇅',
          amountColor: '#ffffff',
        };
      } else if (isSender) {
        // Outgoing transfer
        return {
          label: 'Outgoing Transfer',
          badgeClass: 'withdraw',
          desc: tx.description || `Transfer to Acc #${tx.receiverAccount?.accountNumber}`,
          flow: '-',
          amountColor: '#f43f5e',
        };
      } else {
        // Incoming transfer
        return {
          label: 'Incoming Transfer',
          badgeClass: 'deposit',
          desc: tx.description || `Transfer from Acc #${tx.senderAccount?.accountNumber}`,
          flow: '+',
          amountColor: '#10b981',
        };
      }
    }

    return {
      label: 'Transaction',
      badgeClass: 'transfer',
      desc: tx.description || 'Completed transaction',
      flow: '',
      amountColor: '#ffffff',
    };
  };

  return (
    <div className="glass-container fade-in" style={{ flex: 1 }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-section">
          <h1>Welcome Back, {user?.name}</h1>
          <p className="page-subtitle">Manage your funds and audit logs</p>
        </div>
        <button className="glass-btn primary" onClick={() => setIsOpeningAccount(true)}>
          + Open Account
        </button>
      </div>

      <Notification message={openAccountSuccess} type="success" onClose={() => setOpenAccountSuccess('')} />
      <Notification message={openAccountError} type="danger" onClose={() => setOpenAccountError('')} />
      <Notification message={apiError} type="danger" onClose={() => setApiError('')} />

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Left Side: Balances and Action shortcuts */}
        <div className="balance-card-container">
          <h2 style={{ fontSize: '1.25rem', opacity: 0.8 }}>Asset Accounts</h2>
          
          {accounts.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ marginBottom: '15px' }}>You do not have any open accounts yet.</p>
              <button className="glass-btn primary" onClick={() => setIsOpeningAccount(true)}>
                Open Your First Account
              </button>
            </div>
          ) : (
            accounts.map((acc) => (
              <div className={`bank-card ${acc.accountType}`} key={acc._id}>
                <div className="card-top">
                  <span className="card-logo">VortexBank</span>
                  <div className="card-chip-container">
                    <span className="card-contactless">📶</span>
                    <div className="card-chip"></div>
                  </div>
                </div>
                <div className="card-middle">
                  <div className="card-number">
                    {acc.accountNumber.replace(/(\d{4})(\d{4})(\d{2})/, '$1 $2 $3')}
                  </div>
                  <div className="card-balance-display">
                    <span className="card-balance-label">{acc.accountType} Balance</span>
                    <span className="card-balance-value">{formatCurrency(acc.balance)}</span>
                  </div>
                </div>
                <div className="card-bottom">
                  <div className="card-holder">
                    <span className="card-holder-label">Card Holder</span>
                    <span className="card-holder-name">{user?.name?.toUpperCase() || 'VALUED CUSTOMER'}</span>
                  </div>
                  <div className="card-brand">
                    <span className="card-brand-text">VISA</span>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Quick Action Shortcuts */}
          <h2 style={{ fontSize: '1.25rem', opacity: 0.8, marginTop: '10px' }}>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/transfer" className="action-btn">
              <span className="action-icon">💸</span>
              <span>Send Money</span>
            </Link>
            <Link to="/deposit-withdraw" className="action-btn">
              <span className="action-icon">🏦</span>
              <span>ATM Portal</span>
            </Link>
            <Link to="/transactions" className="action-btn">
              <span className="action-icon">📜</span>
              <span>View Statements</span>
            </Link>
          </div>
        </div>

        {/* Right Side: Recent Transactions */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.25rem', opacity: 0.8 }}>Recent Transactions</h2>
            {recentTransactions.length > 0 && (
              <Link to="/transactions" style={{ fontSize: '0.9rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>
                View All
              </Link>
            )}
          </div>

          <div className="glass-card" style={{ padding: '20px' }}>
            {loadingTransactions ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="spinner" style={{ width: '30px', height: '30px', margin: '0 auto 10px' }}></div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading statements...</p>
              </div>
            ) : recentTransactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '45px 20px', color: 'var(--text-secondary)' }}>
                <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '15px' }}>📭</span>
                <p style={{ fontSize: '0.95rem' }}>No transactions recorded yet.</p>
                <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '5px' }}>Perform a deposit to get started.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {recentTransactions.map((tx) => {
                  const details = getTransactionDetails(tx);
                  return (
                    <div 
                      key={tx._id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        padding: '12px', 
                        borderBottom: '1px solid var(--glass-border)',
                        gap: '10px'
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span className={`status-badge ${details.badgeClass}`} style={{ transform: 'scale(0.9)', transformOrigin: 'left center' }}>
                            {details.label}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {formatDate(tx.createdAt)}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.9rem', fontWeight: '500', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {details.desc}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right', fontWeight: '700', color: details.amountColor, whiteSpace: 'nowrap' }}>
                        {details.flow} {formatCurrency(tx.amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Account Opening Modal */}
      <Modal
        isOpen={isOpeningAccount}
        title="Open New Account"
        onClose={() => setIsOpeningAccount(false)}
        onConfirm={handleOpenAccount}
        confirmText="Create Account"
        confirmType="primary"
      >
        <p style={{ marginBottom: '20px', fontSize: '0.95rem' }}>
          Select the type of account you would like to open. Each user is allowed multiple checkings and savings accounts.
        </p>
        <div className="form-group">
          <label className="form-label" htmlFor="newAccountType">Account Type</label>
          <select
            className="glass-input glass-select"
            id="newAccountType"
            value={newAccountType}
            onChange={(e) => setNewAccountType(e.target.value)}
          >
            <option value="savings">Savings Account (Default 0% Interest)</option>
            <option value="checking">Checking Account (Everyday Transactions)</option>
          </select>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
