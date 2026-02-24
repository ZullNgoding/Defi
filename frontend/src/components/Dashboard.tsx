import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount, useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { STAKING_POOL_ABI, CONTRACT_ADDRESSES } from '../contracts/types';

// Types
export interface Pool {
  id: number;
  name: string;
  apr: number;
  tvl: string;
  type: 'stable' | 'volatile' | 'high-yield' | 'lst';
  description: string;
}

export interface Transaction {
  id: number;
  type: 'stake' | 'withdraw' | 'claim';
  amount: string;
  symbol: string;
  status: 'completed' | 'pending' | 'failed';
  timestamp: string;
  network: string;
  dateGroup: 'today' | 'yesterday' | 'older';
}

// Sample data for fallback
export const samplePools: Pool[] = [
  {
    id: 1,
    name: 'USDC / ETH',
    apr: 12.5,
    tvl: '$45.2M',
    type: 'volatile',
    description: 'Low risk, high liquidity pair for consistent returns across all market cycles.',
  },
  {
    id: 2,
    name: 'STAKE / SOL',
    apr: 48.2,
    tvl: '$12.8M',
    type: 'high-yield',
    description: 'Maximize rewards by staking StakeHub native tokens paired with Solana.',
  },
  {
    id: 3,
    name: 'USDT / DAI',
    apr: 6.4,
    tvl: '$89.1M',
    type: 'stable',
    description: 'Conservative staking with minimal impermanent loss risk for stable value storage.',
  },
  {
    id: 4,
    name: 'stETH / ETH',
    apr: 8.9,
    tvl: '$156.4M',
    type: 'lst',
    description: 'Optimized liquid staking token pair with enhanced yields from dual sources.',
  },
];

export const sampleTransactions: Transaction[] = [
  {
    id: 1,
    type: 'stake',
    amount: '0.5',
    symbol: 'BTC',
    status: 'completed',
    timestamp: '10:45 AM',
    network: 'Bitcoin Network',
    dateGroup: 'today',
  },
  {
    id: 2,
    type: 'claim',
    amount: '120',
    symbol: 'STAKE',
    status: 'pending',
    timestamp: '08:22 AM',
    network: 'Rewards Pool',
    dateGroup: 'today',
  },
  {
    id: 3,
    type: 'withdraw',
    amount: '2.0',
    symbol: 'ETH',
    status: 'completed',
    timestamp: '4:15 PM',
    network: 'Ethereum Mainnet',
    dateGroup: 'yesterday',
  },
  {
    id: 4,
    type: 'stake',
    amount: '1.2',
    symbol: 'BTC',
    status: 'failed',
    timestamp: '11:30 AM',
    network: 'Bitcoin Network',
    dateGroup: 'older',
  },
];

// Helper function to safely extract bigint from contract data
function safeGetBigInt(data: unknown, index: number): bigint {
  if (!data || typeof data !== 'object') return 0n;
  if (Array.isArray(data)) {
    const value = data[index];
    return typeof value === 'bigint' ? value : 0n;
  }
  return 0n;
}

// Dashboard Component
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  
  // Use zero address if not connected
  const userAddress = address || '0x0000000000000000000000000000000000000000';
  
  // Fetch pool count
  const { data: poolCountData } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'getPoolCount',
  });
  
  const poolCount = poolCountData ? Number(poolCountData) : 0;
  
  // Fetch user's staked amount and pending rewards for pool 0
  const { data: userInfoData } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'userInfo',
    args: [0n, userAddress as `0x${string}`],
  });
  
  const { data: pendingRewardsData } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'pendingRewards',
    args: [0n, userAddress as `0x${string}`],
  });
  
  // Fetch pool TVL (totalStaked)
  const { data: poolData } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'pools',
    args: [0n],
  });
  
  // Format values safely
  const userStakedAmount = safeGetBigInt(userInfoData, 0);
  const userPendingRewards = typeof pendingRewardsData === 'bigint' ? pendingRewardsData : 0n;
  const poolTotalStaked = safeGetBigInt(poolData, 2);
  const rewardRate = safeGetBigInt(poolData, 1);
  
  const formattedStaked = formatEther(userStakedAmount);
  const formattedRewards = formatEther(userPendingRewards);
  const formattedTVL = formatEther(poolTotalStaked);
  
  // Calculate TVL in USD (assuming $2500 per ETH for demo)
  const tvlUSD = (parseFloat(formattedTVL) * 2500).toLocaleString('en-US', { maximumFractionDigits: 0 });
  
  // Get user's total staked
  const userStakedUSD = (parseFloat(formattedStaked) * 2500).toLocaleString('en-US', { maximumFractionDigits: 2 });
  
  // Calculate APR from pool data
  const apr = poolTotalStaked > 0n ? Number(formatEther(rewardRate)) * 31536000 / Number(formatEther(poolTotalStaked)) * 100 : 0;

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-xl bg-card-dark border border-border-dark flex flex-col gap-2">
          <span className="text-slate-400 text-sm font-medium">Total Value Locked</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold">${tvlUSD}</span>
            <span className="text-accent-green text-sm font-bold flex items-center">
              <span className="material-symbols-outlined text-xs">trending_up</span> 2.4%
            </span>
          </div>
        </div>
        <div className="p-6 rounded-xl bg-card-dark border border-border-dark flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-5xl">bolt</span>
          </div>
          <span className="text-slate-400 text-sm font-medium">Global APR</span>
          <span className="text-3xl font-extrabold text-primary">{apr.toFixed(1)}%</span>
        </div>
        <div className="p-6 rounded-xl bg-card-dark border border-border-dark flex flex-col gap-2">
          <span className="text-slate-400 text-sm font-medium">My Total Staked</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold">{parseFloat(formattedStaked).toFixed(2)} ETH</span>
            <span className="text-accent-green text-sm font-bold flex items-center">
              <span className="material-symbols-outlined text-xs">trending_up</span> 5.1%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Primary Actions */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Staking Pool Card */}
          <section className="bg-card-dark border border-border-dark rounded-xl overflow-hidden">
            <div className="p-6 border-b border-border-dark flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold">Yield Farming Dashboard</h2>
                <p className="text-slate-400 text-sm">Stake tokens to earn farming points (convertible to SHUB)</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-accent-green/10 text-accent-green text-xs font-bold uppercase tracking-wider">Active Pool</span>
            </div>
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="w-full md:w-1/3 aspect-video rounded-lg bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAx3vUu0gtUz2wegDD668Yy0MyqbryTXlUduK0p-bohzEO7qyJ0rUq24tNsuLYCwPgEgGpgdL53WTG6E4Af4gJgGoW8kkgBdc4Tr6am9LIERwSSUUQ4UOu2ubXKLdkgrETLYIuyt5quXy6dRdcVPSyxLmSCPAT7IPFeAJxZMpIeXa31ZYhTpXo7zf5mZAIUf2Ih5yVR6zMdiHLMSVGxisvsV7Ui_JyE99sq3J19sXhFciKLV9nf3R7UqqShYM5S2KxkZEycnYzJid0')" }}></div>
                <div className="flex-1 space-y-4 w-full">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-slate-400 text-sm">Farming Points</p>
                      <p className="text-2xl font-extrabold">{parseFloat(formattedRewards).toFixed(4)} Points</p>
                      <p className="text-primary text-xs italic">→ Will be converted to SHUB tokens</p>
                    </div>
                    <button 
                      className="px-6 py-2.5 bg-primary hover:bg-primary/90 rounded-lg text-white font-bold transition-all flex items-center gap-2"
                      onClick={() => navigate('/history')}
                      disabled={!isConnected || userPendingRewards === 0n}
                    >
                      Claim Points
                      <span className="material-symbols-outlined text-sm">payments</span>
                    </button>
                  </div>
                  <div className="space-y-2 pt-4 border-t border-border-dark/50">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Your Staked Amount</span>
                      <span>{parseFloat(formattedStaked).toFixed(4)} ETH</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: poolTotalStaked > 0n ? `${(Number(userStakedAmount) * 100) / Number(poolTotalStaked)}%` : '0%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Pool Metrics Grid */}
          <section>
            <h3 className="text-lg font-bold mb-4">Pool Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-card-dark border border-border-dark text-center">
                <span className="material-symbols-outlined text-primary mb-2">groups</span>
                <p className="text-slate-400 text-xs font-medium uppercase mb-1">Pools Available</p>
                <p className="text-lg font-bold">{poolCount}</p>
              </div>
              <div className="p-4 rounded-xl bg-card-dark border border-border-dark text-center">
                <span className="material-symbols-outlined text-primary mb-2">schedule</span>
                <p className="text-slate-400 text-xs font-medium uppercase mb-1">Duration</p>
                <p className="text-lg font-bold">30 Days</p>
              </div>
              <div className="p-4 rounded-xl bg-card-dark border border-border-dark text-center">
                <span className="material-symbols-outlined text-primary mb-2">lock</span>
                <p className="text-slate-400 text-xs font-medium uppercase mb-1">Min Staking</p>
                <p className="text-lg font-bold">0.1 ETH</p>
              </div>
              <div className="p-4 rounded-xl bg-card-dark border border-border-dark text-center">
                <span className="material-symbols-outlined text-primary mb-2">account_balance</span>
                <p className="text-slate-400 text-xs font-medium uppercase mb-1">Total Staked</p>
                <p className="text-lg font-bold">{parseFloat(formattedTVL).toFixed(2)} ETH</p>
              </div>
            </div>
          </section>

          {/* Recent History */}
          <section className="bg-card-dark border border-border-dark rounded-xl">
            <div className="p-6 border-b border-border-dark flex justify-between items-center">
              <h3 className="text-lg font-bold">Recent History</h3>
              <button 
                className="text-primary text-sm font-bold hover:underline"
                onClick={() => navigate('/history')}
              >
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-400 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Action</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-dark/50">
                  {isConnected ? (
                    userStakedAmount > 0n ? (
                      <tr className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-sm">add_circle</span>
                          </div>
                          <span className="text-sm font-medium">Staked</span>
                        </td>
                        <td className="px-6 py-4 text-sm">{parseFloat(formattedStaked).toFixed(4)} ETH</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-md bg-accent-green/10 text-accent-green text-[10px] font-bold uppercase tracking-tight">Active</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">Now</td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                          No staking history yet. Start staking to see your activity here.
                        </td>
                      </tr>
                    )
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                        Connect your wallet to view your staking history.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Wallet & Fast Actions */}
        <aside className="space-y-6">
          {/* User Wallet Widget */}
          <div className="p-6 rounded-xl bg-card-dark border border-border-dark space-y-6">
            <div>
              <h3 className="text-slate-400 text-sm font-medium mb-1">Your Staked Balance</h3>
              <p className="text-3xl font-extrabold">{parseFloat(formattedStaked).toFixed(4)} ETH</p>
              <p className="text-slate-400 text-xs italic">≈ ${userStakedUSD} USD</p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-lg bg-background-dark/50 border border-border-dark">
                <span className="text-sm text-slate-400">Pending Points</span>
                <span className="text-sm font-bold text-accent-green">{parseFloat(formattedRewards).toFixed(4)} Points</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg bg-background-dark/50 border border-border-dark">
                <span className="text-sm text-slate-400">Network</span>
                <div className="flex items-center gap-2">
                  <div className={`size-2 rounded-full ${isConnected ? 'bg-accent-green' : 'bg-slate-500'}`}></div>
                  <span className="text-sm font-bold">{isConnected ? 'Connected' : 'Disconnected'}</span>
                </div>
              </div>
            </div>
            <button 
              className="w-full py-4 bg-primary hover:bg-primary/90 rounded-xl text-white font-bold text-lg shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 group"
              onClick={() => navigate('/stake')}
            >
              Stake Now
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>

          {/* Stake Quick Form */}
          <div className="p-6 rounded-xl bg-card-dark border border-border-dark">
            <h3 className="text-lg font-bold mb-4">Quick Stake</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-slate-400 uppercase font-bold">Amount to Stake</label>
                <div className="relative">
                  <input 
                    className="w-full bg-background-dark/50 border border-border-dark rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary outline-none text-white" 
                    placeholder="0.00" 
                    type="number"
                  />
                  <button className="absolute right-8 top-1/2 -translate-y-1/2 text-xs font-bold text-primary hover:text-white transition-colors">MAX</button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-slate-400">Estimated APR</span>
                <span className="text-accent-green font-bold">{apr.toFixed(1)}%</span>
              </div>
              <button className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-white font-bold transition-all">
                {isConnected ? 'Approve & Stake' : 'Connect Wallet'}
              </button>
            </div>
          </div>

          {/* SHUB Token Info */}
          <div className="p-6 rounded-xl bg-card-dark border border-border-dark">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">token</span>
              <h3 className="text-lg font-bold">SHUB Token</h3>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              Your farming points will be converted to SHUB tokens in the future. Stake now to accumulate more points!
            </p>
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs text-primary font-medium">Token Launch Coming Soon</p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default Dashboard;
