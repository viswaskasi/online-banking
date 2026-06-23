import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Notification from '../components/Notification';

const Transactions = () => {
  const { accounts, refreshAccounts } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOption, setSortOption] = useState('newest'); // newest, oldest, amount-desc, amount-asc

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await API.get('/transactions/history');
      if (response.data && response.data.status === 'success') {
        setTransactions(response.data.data.transactions);
        setFilteredTransactions(response.data.data.transactions);
      }
    } catch (err) {
      console.error('Error fetching ledger history:', err);
      setApiError('Could not retrieve transaction logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAccounts();
    fetchTransactions();
  }, []);

  // Filter & Sort Logic
  useEffect(() => {
    let result = [...transactions];
    const userAccountNumbers = accounts.map(acc => acc.accountNumber);

    // Search filter (description, account numbers, amounts)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(tx => {
        const descMatch = tx.description?.toLowerCase().includes(term);
        const amountMatch = tx.amount.toString().includes(term);
        const senderMatch = tx.senderAccount?.accountNumber.includes(term);
        const receiverMatch = tx.receiverAccount?.accountNumber.includes(term);
        const idMatch = tx._id.toLowerCase().includes(term);
        return descMatch || amountMatch || senderMatch || receiverMatch || idMatch;
      });
    }

    // Type filter
    if (typeFilter !== 'all') {
      if (typeFilter === 'transfer') {
        result = result.filter(tx => tx.type === 'transfer');
      } else if (typeFilter === 'deposit') {
        result = result.filter(tx => tx.type === 'deposit');
      } else if (typeFilter === 'withdraw') {
        result = result.filter(tx => tx.type === 'withdraw');
      }
    }

    // Sorting
    if (sortOption === 'newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortOption === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortOption === 'amount-desc') {
      result.sort((a, b) => b.amount - a.amount);
    } else if (sortOption === 'amount-asc') {
      result.sort((a, b) => a.amount - b.amount);
    }

    setFilteredTransactions(result);
  }, [searchTerm, typeFilter, sortOption, transactions, accounts]);

  // Helper to format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Helper to format date
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Helper to render type details
  const renderTxDetails = (tx) => {
    const userAccountNumbers = accounts.map(acc => acc.accountNumber);
    const isSender = tx.senderAccount && userAccountNumbers.includes(tx.senderAccount.accountNumber);
    const isReceiver = tx.receiverAccount && userAccountNumbers.includes(tx.receiverAccount.accountNumber);

    if (tx.type === 'deposit') {
      return {
        badge: <span className="status-badge deposit">Deposit</span>,
        sender: '-',
        receiver: tx.receiverAccount?.accountNumber || 'Self',
        flow: '+',
        amountColor: '#10b981',
      };
    } else if (tx.type === 'withdraw') {
      return {
        badge: <span className="status-badge withdraw">Withdrawal</span>,
        sender: tx.senderAccount?.accountNumber || 'Self',
        receiver: '-',
        flow: '-',
        amountColor: '#f43f5e',
      };
    } else if (tx.type === 'transfer') {
      if (isSender && isReceiver) {
        return {
          badge: <span className="status-badge transfer">Self Transfer</span>,
          sender: tx.senderAccount?.accountNumber,
          receiver: tx.receiverAccount?.accountNumber,
          flow: '⇅',
          amountColor: '#ffffff',
        };
      } else if (isSender) {
        return {
          badge: <span className="status-badge withdraw">Transfer Out</span>,
          sender: tx.senderAccount?.accountNumber,
          receiver: tx.receiverAccount?.accountNumber || 'External',
          flow: '-',
          amountColor: '#f43f5e',
        };
      } else {
        return {
          badge: <span className="status-badge deposit">Transfer In</span>,
          sender: tx.senderAccount?.accountNumber || 'External',
          receiver: tx.receiverAccount?.accountNumber,
          flow: '+',
          amountColor: '#10b981',
        };
      }
    }

    return {
      badge: <span className="status-badge transfer">Tx</span>,
      sender: '-',
      receiver: '-',
      flow: '',
      amountColor: '#ffffff',
    };
  };

  return (
    <div className="glass-container fade-in" style={{ flex: 1 }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-section">
          <h1>Statements & Activity</h1>
          <p className="page-subtitle">Search, filter, and view your account statements</p>
        </div>
        <button className="glass-btn secondary" onClick={fetchTransactions} disabled={loading}>
          🔄 Refresh
        </button>
      </div>

      <Notification message={apiError} type="danger" onClose={() => setApiError('')} />

      {/* Filter Control Box */}
      <div className="glass-card ledger-filters">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="search">Search</label>
          <input
            className="glass-input"
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search description, accounts, amount..."
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="typeFilter">Type</label>
          <select
            className="glass-input glass-select"
            id="typeFilter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Transactions</option>
            <option value="deposit">Deposits</option>
            <option value="withdraw">Withdrawals</option>
            <option value="transfer">Transfers</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="sortOption">Sort By</label>
          <select
            className="glass-input glass-select"
            id="sortOption"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* Statements Table */}
      <div class="glass-card" style={{ marginTop: '25px', padding: '15px 25px 25px 25px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <div className="spinner" style={{ margin: '0 auto 15px' }}></div>
            <p>Retrieving statements and activity...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '15px' }}>🔍</span>
            <h3>No Records Found</h3>
            <p style={{ marginTop: '5px', opacity: 0.8 }}>Try adjusting your search terms or filters.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>From Acc</th>
                  <th>To Acc</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => {
                  const details = renderTxDetails(tx);
                  return (
                    <tr key={tx._id}>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {formatDate(tx.createdAt)}
                      </td>
                      <td>{details.badge}</td>
                      <td style={{ fontWeight: '500' }}>{tx.description}</td>
                      <td style={{ fontFamily: 'monospace', letterSpacing: '0.5px' }}>{details.sender}</td>
                      <td style={{ fontFamily: 'monospace', letterSpacing: '0.5px' }}>{details.receiver}</td>
                      <td style={{ 
                        textAlign: 'right', 
                        fontWeight: '700', 
                        color: details.amountColor,
                        fontSize: '1rem' 
                      }}>
                        {details.flow} {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
