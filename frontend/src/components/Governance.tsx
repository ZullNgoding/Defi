import React, { useState } from 'react';
import { useAccount } from 'wagmi';

// Types for Governance
interface Proposal {
  id: number;
  title: string;
  description: string;
  status: 'active' | 'passed' | 'failed' | 'executed';
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  deadline: string;
  proposer: string;
  type: 'parameter' | 'treasury' | 'upgrade' | 'emergency';
}

interface Delegate {
  address: string;
  votes: number;
  name: string;
  proposalsVoted: number;
}

// Sample data - in production, this would come from the smart contract
const sampleProposals: Proposal[] = [
  {
    id: 1,
    title: 'Increase Staking Rewards Pool',
    description: 'Proposal to increase the staking rewards distribution by 20% to incentivize more users to stake their tokens and improve protocol TVL.',
    status: 'active',
    votesFor: 1500000,
    votesAgainst: 450000,
    votesAbstain: 50000,
    deadline: '2024-03-15',
    proposer: '0x7a...3f2d',
    type: 'parameter'
  },
  {
    id: 2,
    title: 'Add New Staking Pool - USDC',
    description: 'Create a new staking pool accepting USDC as staking token with a competitive APY to attract stablecoin holders.',
    status: 'passed',
    votesFor: 2800000,
    votesAgainst: 200000,
    votesAbstain: 100000,
    deadline: '2024-02-28',
    proposer: '0x9b...4e1a',
    type: 'parameter'
  },
  {
    id: 3,
    title: 'Treasury Diversification',
    description: 'Diversify treasury holdings by converting 30% of ETH holdings to USDC for risk management and operational flexibility.',
    status: 'active',
    votesFor: 980000,
    votesAgainst: 1200000,
    votesAbstain: 200000,
    deadline: '2024-03-20',
    proposer: '0x5c...8d3e',
    type: 'treasury'
  },
  {
    id: 4,
    title: 'Protocol Upgrade - Gas Optimization',
    description: 'Upgrade smart contracts to optimize gas usage for staking and claiming operations, reducing user costs by approximately 30%.',
    status: 'executed',
    votesFor: 3500000,
    votesAgainst: 50000,
    votesAbstain: 50000,
    deadline: '2024-01-15',
    proposer: '0x2a...7f9b',
    type: 'upgrade'
  }
];

const sampleDelegates: Delegate[] = [
  { address: '0x1234...abcd', votes: 5000000, name: 'StakeHub DAO', proposalsVoted: 45 },
  { address: '0x5678...efgh', votes: 2500000, name: 'DeFi Alliance', proposalsVoted: 38 },
  { address: '0x9abc...1234', votes: 1200000, name: 'Community Lead', proposalsVoted: 52 },
  { address: '0xdef0...5678', votes: 800000, name: 'Token Holder #1', proposalsVoted: 28 },
];

const Governance: React.FC = () => {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'proposals' | 'delegates' | 'treasury'>('proposals');
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [voteType, setVoteType] = useState<'for' | 'against' | 'abstain' | null>(null);

  const getStatusColor = (status: Proposal['status']) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'passed': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'failed': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'executed': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    }
  };

  const getTypeIcon = (type: Proposal['type']) => {
    switch (type) {
      case 'parameter': return 'tune';
      case 'treasury': return 'account_balance';
      case 'upgrade': return 'upgrade';
      case 'emergency': return 'warning';
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const calculatePercentage = (votes: number, total: number): number => {
    if (total === 0) return 0;
    return Math.round((votes / total) * 100);
  };

  return (
    <div className="min-h-screen bg-background-dark p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Governance</h1>
          <p className="text-slate-400">Participate in protocol decisions and shape the future of StakeHub</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card-dark border border-border-dark rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary">how_to_vote</span>
              <span className="text-slate-400 text-sm">Total Proposals</span>
            </div>
            <p className="text-2xl font-bold text-white">{sampleProposals.length}</p>
          </div>
          <div className="bg-card-dark border border-border-dark rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-green-400">pending_actions</span>
              <span className="text-slate-400 text-sm">Active Proposals</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {sampleProposals.filter(p => p.status === 'active').length}
            </p>
          </div>
          <div className="bg-card-dark border border-border-dark rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-blue-400">groups</span>
              <span className="text-slate-400 text-sm">Active Delegates</span>
            </div>
            <p className="text-2xl font-bold text-white">{sampleDelegates.length}</p>
          </div>
          <div className="bg-card-dark border border-border-dark rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-purple-400">account_balance</span>
              <span className="text-slate-400 text-sm">Treasury Value</span>
            </div>
            <p className="text-2xl font-bold text-white">$2.4M</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border-dark">
          <button
            onClick={() => setActiveTab('proposals')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'proposals'
                ? 'text-primary border-b-2 border-primary'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Proposals
          </button>
          <button
            onClick={() => setActiveTab('delegates')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'delegates'
                ? 'text-primary border-b-2 border-primary'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Delegates
          </button>
          <button
            onClick={() => setActiveTab('treasury')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'treasury'
                ? 'text-primary border-b-2 border-primary'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Treasury
          </button>
        </div>

        {/* Proposals Tab */}
        {activeTab === 'proposals' && (
          <div className="space-y-4">
            {sampleProposals.map((proposal) => {
              const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
              const forPercentage = calculatePercentage(proposal.votesFor, totalVotes);
              
              return (
                <div
                  key={proposal.id}
                  className="bg-card-dark border border-border-dark rounded-xl p-6 hover:border-primary/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedProposal(proposal)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(proposal.status)}`}>
                        {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400 text-sm">
                        <span className="material-symbols-outlined text-lg">{getTypeIcon(proposal.type)}</span>
                        {proposal.type.charAt(0).toUpperCase() + proposal.type.slice(1)}
                      </span>
                    </div>
                    <span className="text-slate-500 text-sm">#{proposal.id}</span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-white mb-2">{proposal.title}</h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">{proposal.description}</p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <span className="text-slate-500">by <span className="text-slate-400">{proposal.proposer}</span></span>
                      <span className="text-slate-500">Deadline: <span className="text-slate-400">{proposal.deadline}</span></span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-green-400">For: {formatNumber(proposal.votesFor)}</span>
                      <span className="text-red-400">Against: {formatNumber(proposal.votesAgainst)}</span>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">{forPercentage}% Quorum</span>
                      <span className="text-slate-500">{formatNumber(totalVotes)} votes</span>
                    </div>
                    <div className="h-2 bg-background-dark rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                        style={{ width: `${forPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Delegates Tab */}
        {activeTab === 'delegates' && (
          <div className="bg-card-dark border border-border-dark rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-background-dark">
                <tr>
                  <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Delegate</th>
                  <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Votes</th>
                  <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Proposals Voted</th>
                  <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-dark">
                {sampleDelegates.map((delegate, index) => (
                  <tr key={index} className="hover:bg-background-dark/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold">
                          {delegate.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{delegate.name}</p>
                          <p className="text-slate-500 text-sm">{delegate.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">{formatNumber(delegate.votes)}</td>
                    <td className="px-6 py-4 text-slate-400">{delegate.proposalsVoted}</td>
                    <td className="px-6 py-4">
                      <button className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors">
                        Delegate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Treasury Tab */}
        {activeTab === 'treasury' && (
          <div className="space-y-6">
            <div className="bg-card-dark border border-border-dark rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Treasury Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-background-dark rounded-lg p-4">
                  <p className="text-slate-400 text-sm mb-1">Total Treasury</p>
                  <p className="text-2xl font-bold text-white">$2,450,000</p>
                </div>
                <div className="bg-background-dark rounded-lg p-4">
                  <p className="text-slate-400 text-sm mb-1">Monthly Income</p>
                  <p className="text-2xl font-bold text-green-400">$125,000</p>
                </div>
                <div className="bg-background-dark rounded-lg p-4">
                  <p className="text-slate-400 text-sm mb-1">Monthly Expenses</p>
                  <p className="text-2xl font-bold text-red-400">$45,000</p>
                </div>
              </div>
            </div>

            <div className="bg-card-dark border border-border-dark rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Asset Allocation</h3>
              <div className="space-y-4">
                {[
                  { name: 'Ethereum (ETH)', amount: '$1,200,000', percentage: 49, color: 'bg-blue-500' },
                  { name: 'USDC Stablecoin', amount: '$800,000', percentage: 33, color: 'bg-green-500' },
                  { name: 'StakeHub Token', amount: '$350,000', percentage: 14, color: 'bg-purple-500' },
                  { name: 'Other Assets', amount: '$100,000', percentage: 4, color: 'bg-slate-500' },
                ].map((asset, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{asset.name}</span>
                      <span className="text-slate-400">{asset.amount} ({asset.percentage}%)</span>
                    </div>
                    <div className="h-2 bg-background-dark rounded-full overflow-hidden">
                      <div
                        className={`h-full ${asset.color} rounded-full`}
                        style={{ width: `${asset.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card-dark border border-border-dark rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Transactions</h3>
              <div className="space-y-3">
                {[
                  { type: 'in', amount: '+$50,000 USDC', description: 'Staking fees collected', date: '2024-02-20' },
                  { type: 'out', amount: '-$25,000 USDC', description: 'Development grant payment', date: '2024-02-18' },
                  { type: 'in', amount: '+$75,000 USDC', description: 'Staking rewards distribution', date: '2024-02-15' },
                ].map((tx, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-border-dark last:border-0">
                    <div className="flex items-center gap-3">
                      <span className={`material-symbols-outlined ${tx.type === 'in' ? 'text-green-400' : 'text-red-400'}`}>
                        {tx.type === 'in' ? 'arrow_downward' : 'arrow_upward'}
                      </span>
                      <div>
                        <p className="text-white text-sm">{tx.description}</p>
                        <p className="text-slate-500 text-xs">{tx.date}</p>
                      </div>
                    </div>
                    <span className={`font-medium ${tx.type === 'in' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Proposal Detail Modal */}
        {selectedProposal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={() => setSelectedProposal(null)}>
            <div className="bg-card-dark border border-border-dark rounded-xl max-w-2xl w-full p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedProposal.status)}`}>
                  {selectedProposal.status.charAt(0).toUpperCase() + selectedProposal.status.slice(1)}
                </span>
                <button onClick={() => setSelectedProposal(null)} className="text-slate-400 hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              
              <h2 className="text-xl font-bold text-white mb-2">{selectedProposal.title}</h2>
              <p className="text-slate-400 mb-6">{selectedProposal.description}</p>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-background-dark rounded-lg p-4 text-center">
                  <p className="text-green-400 text-lg font-bold">{formatNumber(selectedProposal.votesFor)}</p>
                  <p className="text-slate-400 text-sm">For</p>
                </div>
                <div className="bg-background-dark rounded-lg p-4 text-center">
                  <p className="text-red-400 text-lg font-bold">{formatNumber(selectedProposal.votesAgainst)}</p>
                  <p className="text-slate-400 text-sm">Against</p>
                </div>
                <div className="bg-background-dark rounded-lg p-4 text-center">
                  <p className="text-slate-400 text-lg font-bold">{formatNumber(selectedProposal.votesAbstain)}</p>
                  <p className="text-slate-400 text-sm">Abstain</p>
                </div>
              </div>

              {selectedProposal.status === 'active' && isConnected && (
                <div className="border-t border-border-dark pt-4">
                  <p className="text-white text-sm font-medium mb-3">Cast your vote</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setVoteType('for')}
                      className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                        voteType === 'for'
                          ? 'bg-green-500 text-white'
                          : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                      }`}
                    >
                      Vote For
                    </button>
                    <button
                      onClick={() => setVoteType('against')}
                      className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                        voteType === 'against'
                          ? 'bg-red-500 text-white'
                          : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                      }`}
                    >
                      Vote Against
                    </button>
                    <button
                      onClick={() => setVoteType('abstain')}
                      className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                        voteType === 'abstain'
                          ? 'bg-slate-500 text-white'
                          : 'bg-slate-500/10 text-slate-400 hover:bg-slate-500/20'
                      }`}
                    >
                      Abstain
                    </button>
                  </div>
                </div>
              )}

              {!isConnected && selectedProposal.status === 'active' && (
                <div className="border-t border-border-dark pt-4 text-center">
                  <p className="text-slate-400">Connect your wallet to vote</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Governance;

