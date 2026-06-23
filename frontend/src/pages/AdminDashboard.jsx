import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Notification from '../components/Notification';

const AdminDashboard = () => {
  const { user } = useAuth();
  
  const [usersList, setUsersList] = useState([]);
  const [transactionsList, setTransactionsList] = useState([]);
  const [filteredTxList, setFilteredTxList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  
  // Filtering for admin logs
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // Fetch users
      const usersResponse = await API.get('/admin/users');
      let fetchedUsers = [];
      if (usersResponse.data && usersResponse.data.status === 'success') {
        fetchedUsers = usersResponse.data.data.users;
        setUsersList(fetchedUsers);
      }

      // Fetch transactions
      const txResponse = await API.get('/admin/transactions');
      if (txResponse.data && txResponse.data.status === 'success') {
        const fetchedTx = txResponse.data.data.transactions;
        setTransactionsList(fetchedTx);
        setFilteredTxList(fetchedTx);
      }

    } catch (err) {
      console.error('Failed to load admin auditing logs:', err);
      setApiError('Unauthorized or API connection failed. Check admin privileges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Filter global transactions
  useEffect(() => {
    let filtered = [...transactionsList];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(tx => {
        const senderName = tx.senderAccount?.user?.name?.toLowerCase().includes(q);
        const senderEmail = tx.senderAccount?.user?.email?.toLowerCase().includes(q);
        const senderAcc = tx.senderAccount?.accountNumber.includes(q);
        
        const receiverName = tx.receiverAccount?.user?.name?.toLowerCase().includes(q);
        const receiverEmail = tx.receiverAccount?.user?.email?.toLowerCase().includes(q);
        const receiverAcc = tx.receiverAccount?.accountNumber.includes(q);

        const desc = tx.description?.toLowerCase().includes(q);
        const amount = tx.amount.toString().includes(q);

        return senderName || senderEmail || senderAcc || receiverName || receiverEmail || receiverAcc || desc || amount;
      });
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.type === typeFilter);
    }

    setFilteredTxList(filtered);
  }, [searchQuery, typeFilter, transactionsList]);

  // Compute Total Reserves
  // Every registered user starts with a default savings account credited with ₹1000 starter balance
  const calculateReserves = () => {
    const startingReserves = usersList.length * 1000;
    let netAtmAdjustment = 0;

    transactionsList.forEach(tx => {
      if (tx.type === 'deposit') {
        netAtmAdjustment += tx.amount;
      } else if (tx.type === 'withdraw') {
        netAtmAdjustment -= tx.amount;
      }
      // Note: Transfers do not impact global reserves as they shift funds internally
    });

    return startingReserves + netAtmAdjustment;
  };

  const totalReserves = calculateReserves();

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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Helper to resolve transaction actor details
  const resolveActor = (account) => {
    if (!account) return { name: 'ATM Terminal', accNum: '-' };
    return {
      name: account.user?.name || 'System User',
      accNum: account.accountNumber,
      email: account.user?.email || ''
    };
  };

  return (
    <div className="glass-container fade-in" style={{ flex: 1 }}>
      <div className="page-header">
        <div className="page-title-section">
          <h1>System Auditor Dashboard</h1>
          <p className="page-subtitle">Global reserve monitor and transaction records</p>
        </div>
        <button className="glass-btn secondary" onClick={fetchAdminData} disabled={loading}>
          🔄 Sync Transactions
        </button>
      </div>

      <Notification message={apiError} type="danger" onClose={() => setApiError('')} />

      {/* Stats Cards */}
      <div className="admin-stats">
        <div className="glass-card stat-card">
          <div className="stat-label">Total Vault Reserves</div>
          <div className="stat-value reserves">{formatCurrency(totalReserves)}</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-label">Registered Accounts</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{usersList.length}</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-label">Global Transaction Vol</div>
          <div className="stat-value">{transactionsList.length} txs</div>
        </div>
      </div>

      {/* Main split grid */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Left Side: Users list */}
        <div>
          <h2 style={{ fontSize: '1.25rem', opacity: 0.8, marginBottom: '15px' }}>Audited Users</h2>
          <div className="glass-card" style={{ padding: '20px' }}>
            {loading ? (
              <p style={{ textAlign: 'center' }}>Loading users...</p>
            ) : usersList.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No registered users found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                {usersList.map((usr) => (
                  <div 
                    key={usr._id} 
                    style={{ 
                      padding: '12px', 
                      background: 'rgba(255,255,255,0.01)', 
                      borderRadius: '10px', 
                      border: '1px solid var(--glass-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.95rem' }}>{usr.name}</strong>
                      <span className={`user-tag ${usr.role === 'admin' ? 'admin' : ''}`} style={{ transform: 'scale(0.8)', transformOrigin: 'right center', padding: '2px 8px' }}>
                        {usr.role}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{usr.email}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Created: {new Date(usr.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Global Transaction Ledger */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '1.25rem', opacity: 0.8 }}>Global Logs</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                className="glass-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search user, account..."
                style={{ padding: '6px 12px', fontSize: '0.85rem', width: '200px' }}
              />
              <select
                className="glass-input glass-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{ padding: '6px 30px 6px 12px', fontSize: '0.85rem', width: '120px' }}
              >
                <option value="all">All types</option>
                <option value="deposit">Deposits</option>
                <option value="withdraw">Withdraws</option>
                <option value="transfer">Transfers</option>
              </select>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '20px' }}>
            {loading ? (
              <p style={{ textAlign: 'center' }}>Loading transactions...</p>
            ) : filteredTxList.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>No matching transaction logs found.</p>
            ) : (
              <div className="admin-log-container">
                <div className="table-container" style={{ margin: 0 }}>
                  <table className="glass-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Sender (Source)</th>
                        <th>Receiver (Dest)</th>
                        <th>Description</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTxList.map((tx) => {
                        const sender = resolveActor(tx.senderAccount);
                        const receiver = resolveActor(tx.receiverAccount);
                        
                        let badgeClass = 'transfer';
                        if (tx.type === 'deposit') badgeClass = 'deposit';
                        if (tx.type === 'withdraw') badgeClass = 'withdraw';

                        return (
                          <tr key={tx._id}>
                            <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              {formatDate(tx.createdAt)}
                            </td>
                            <td>
                              <span className={`status-badge ${badgeClass}`} style={{ transform: 'scale(0.8)', transformOrigin: 'left center' }}>
                                {tx.type}
                              </span>
                            </td>
                            <td>
                              <div style={{ fontSize: '0.85rem', fontWeight: '500' }}>{sender.name}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{sender.accNum}</span>
                            </td>
                            <td>
                              <div style={{ fontSize: '0.85rem', fontWeight: '500' }}>{receiver.name}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{receiver.accNum}</span>
                            </td>
                            <td style={{ fontSize: '0.85rem' }}>{tx.description}</td>
                            <td style={{ textAlign: 'right', fontWeight: '700', fontSize: '0.9rem' }}>
                              {formatCurrency(tx.amount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
