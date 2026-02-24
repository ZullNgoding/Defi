import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sampleTransactions, Transaction } from './Dashboard';

const TransactionHistory: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'stake', label: 'Staked' },
    { id: 'claim', label: 'Claimed' },
    { id: 'withdraw', label: 'Withdrawn' },
  ];

  const filteredTransactions = sampleTransactions.filter(tx => {
    if (activeFilter === 'all') return true;
    return tx.type === activeFilter;
  });

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      case 'pending':
        return 'bg-primary/10 text-primary';
      case 'failed':
        return 'bg-red-500/10 text-red-600 dark:text-red-400';
      default:
        return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getActionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'stake':
        return { icon: 'arrow_upward', color: 'bg-emerald-500/10 text-emerald-500' };
      case 'claim':
        return { icon: 'redeem', color: 'bg-primary/10 text-primary' };
      case 'withdraw':
        return { icon: 'arrow_downward', color: 'bg-orange-500/10 text-orange-500' };
      default:
        return { icon: 'swap_horiz', color: 'bg-slate-500/10 text-slate-400' };
    }
  };

  const getDateGroupLabel = (dateGroup: Transaction['dateGroup']) => {
    switch (dateGroup) {
      case 'today': return 'Today';
      case 'yesterday': return 'Yesterday';
      case 'older': return 'Oct 24, 2023';
      default: return '';
    }
  };

  const groupedTransactions = filteredTransactions.reduce((acc, tx) => {
    const group = tx.dateGroup;
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(tx);
    return acc;
  }, {} as Record<string, Transaction[]>);

  return (
    <main className="flex flex-1 justify-center py-8 px-4 md:px-0">
      <div className="layout-content-container flex flex-col max-w-[800px] flex-1 gap-6">
        {/* Page Header & Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Transaction History</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Review your recent staking and reward activities across all networks.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-lg font-bold text-sm transition-all">
            <span className="material-symbols-outlined text-[20px]">download</span>
            <span>Download CSV</span>
          </button>
        </div>

        {/* Search and Filters Section */}
        <div className="flex flex-col gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          {/* Search Bar */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <span className="material-symbols-outlined">search</span>
            </div>
            <input 
              className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-slate-900 dark:text-white placeholder-slate-400" 
              placeholder="Search by transaction hash or asset name..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {/* Filter Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {filters.map((filter) => (
              <button 
                key={filter.id}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  activeFilter === filter.id 
                    ? 'bg-primary text-white' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction List */}
        <div className="flex flex-col gap-8">
          {Object.entries(groupedTransactions).map(([dateGroup, txs]) => (
            <section key={dateGroup} className="flex flex-col gap-3">
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider px-1">
                {getDateGroupLabel(dateGroup as Transaction['dateGroup'])}
              </h3>
              <div className="flex flex-col gap-1 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                {txs.map((tx) => {
                  const action = getActionIcon(tx.type);
                  return (
                    <div 
                      key={tx.id}
                      className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`size-10 rounded-full ${action.color} flex items-center justify-center`}>
                          <span className="material-symbols-outlined">{action.icon}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-slate-900 dark:text-white font-bold">
                            {tx.type === 'stake' ? 'Staked' : tx.type === 'withdraw' ? 'Withdrawn' : 'Claimed'} {tx.amount} {tx.symbol}
                          </span>
                          <span className="text-slate-500 dark:text-slate-500 text-xs">{tx.timestamp} • {tx.network}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                          <span className={`font-bold ${tx.type === 'withdraw' ? 'text-slate-900 dark:text-white' : 'text-emerald-500'}`}>
                            {tx.type === 'withdraw' ? '+' : '-'}{tx.amount} {tx.symbol}
                          </span>
                          <span className="text-slate-500 text-xs">${(parseFloat(tx.amount) * 2500).toFixed(2)}</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight ${getStatusBadge(tx.status)}`}>
                          {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Load More */}
          <div className="flex justify-center pb-12">
            <button className="px-6 py-2.5 text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-white font-bold transition-all flex items-center gap-2">
              <span>Load more transactions</span>
              <span className="material-symbols-outlined text-[18px]">expand_more</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default TransactionHistory;

