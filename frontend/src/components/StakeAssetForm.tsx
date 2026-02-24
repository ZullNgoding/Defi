import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { useParams } from 'react-router-dom';
import { parseEther, isAddress, Address } from 'viem';
import { useStake, useTokenBalance, useApproveToken, useAllowance, SAMPLE_POOLS } from '../hooks/useStaking';
import type { PoolData } from '../contracts/types';

// ============================================
// Type Declarations for Vite Import Meta
// ============================================

interface ImportMetaEnv {
  readonly VITE_STAKING_POOL_ADDRESS: string;
  readonly VITE_RPC_URL: string;
  readonly VITE_CHAIN_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// ============================================
// Helper Functions - Safe Type Conversions
// ============================================

function toBigInt(value: unknown): bigint {
  if (value === undefined || value === null) {
    return 0n;
  }
  
  // Handle empty object from wagmi
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (Object.keys(obj).length === 0) {
      return 0n;
    }
  }
  
  if (typeof value === 'bigint') {
    return value;
  }
  
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return 0n;
    }
    return BigInt(Math.floor(value));
  }
  
  if (typeof value === 'string') {
    try {
      return BigInt(value);
    } catch {
      return 0n;
    }
  }
  
  return 0n;
}

function toAddress(value: string | undefined): Address {
  if (!value || !isAddress(value)) {
    return '0x0000000000000000000000000000000000000000';
  }
  return value as Address;
}

function getStakingPoolAddress(): Address {
  const envAddress = import.meta.env.VITE_STAKING_POOL_ADDRESS;
  return toAddress(envAddress);
}

// ============================================
// Component
// ============================================

export function StakeAssetForm() {
  const { poolId: poolIdParam } = useParams<{ poolId?: string }>();
  const poolId = poolIdParam ? parseInt(poolIdParam, 10) : 0;
  
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState('');
  const [isMax, setIsMax] = useState(false);

  const pool: PoolData | undefined = SAMPLE_POOLS.find((p: PoolData) => p.id === poolId);

  const { 
    stake, 
    isPending, 
    isConfirming, 
    isConfirmed, 
    error, 
    reset 
  } = useStake();
  
  const stakingTokenAddress = toAddress(pool?.stakingToken);
  const { 
    balance: rawBalance, 
    formattedBalance, 
    isLoading: isLoadingBalance 
  } = useTokenBalance(pool?.stakingToken || '');
  
  const balance = toBigInt(rawBalance);
  
  const { 
    approve, 
    isPending: isApprovePending 
  } = useApproveToken();
  
  const stakingPoolAddress = getStakingPoolAddress();
  
  const { 
    allowance: rawAllowance, 
    isLoading: isLoadingAllowance 
  } = useAllowance(
    pool?.stakingToken || '',
    stakingPoolAddress
  );
  
  const allowance = toBigInt(rawAllowance);

  const handleMaxClick = useCallback(() => {
    if (formattedBalance && formattedBalance !== '0' && formattedBalance !== '0.0') {
      setAmount(formattedBalance);
      setIsMax(true);
    }
  }, [formattedBalance]);

  const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers and decimals
    if (/^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      setIsMax(false);
    }
  }, []);

  const handleStake = useCallback(async () => {
    if (!address || !amount || !pool) return;

    try {
      const amountBigInt = parseEther(amount);
      
      if (allowance < amountBigInt) {
        approve(
          toAddress(pool.stakingToken),
          stakingPoolAddress,
          amount
        );
      } else {
        stake(poolId, amount);
      }
    } catch (err) {
      console.error('Stake error:', err);
    }
  }, [address, amount, pool, allowance, approve, stake, poolId, stakingPoolAddress]);

  const handleApprove = useCallback(() => {
    if (!address || !amount || !pool) return;

    try {
      approve(
        toAddress(pool.stakingToken),
        stakingPoolAddress,
        amount
      );
    } catch (err) {
      console.error('Approve error:', err);
    }
  }, [address, amount, pool, approve, stakingPoolAddress]);

  const needsApproval = useCallback((): boolean => {
    if (!amount) return false;
    
    try {
      const amountBigInt = parseEther(amount);
      return allowance < amountBigInt;
    } catch {
      return false;
    }
  }, [amount, allowance]);

  const isLoading = isLoadingBalance || isLoadingAllowance;
  const canStake = isConnected && amount && parseFloat(amount) > 0;
  const needsApprove = canStake && needsApproval();
  const hasBalance = balance > 0n;

  return (
    <div className="bg-[#1a1d23] border border-[#2d3748] rounded-xl p-6 text-white">
      <h3 className="m-0 mb-5 text-xl font-semibold">Stake {pool?.name || 'Token'}</h3>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
          <p className="m-0 mb-2 text-red-500 text-sm">{error.message}</p>
          <button 
            onClick={reset}
            className="bg-transparent border border-red-500 text-red-500 px-3 py-1 rounded text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {isConfirmed && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-4">
          <p className="m-0 mb-2 text-green-500 text-sm">Transaction confirmed!</p>
          <button 
            onClick={reset}
            className="bg-transparent border border-green-500 text-green-500 px-3 py-1 rounded text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 mb-4 text-sm text-slate-400">
        <span>Balance: </span>
        {isLoadingBalance ? (
          <span>Loading...</span>
        ) : (
          <span>{formattedBalance || '0'} {pool?.name?.split(' / ')[0] || 'TOKEN'}</span>
        )}
        <button 
          onClick={handleMaxClick}
          disabled={isLoading || !hasBalance}
          className="bg-transparent border border-indigo-500 text-indigo-500 px-2 py-1 rounded text-xs font-semibold transition-all hover:bg-indigo-500 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
        >
          MAX
        </button>
      </div>

      <div className="relative mb-4">
        <input
          type="text"
          value={amount}
          onChange={handleAmountChange}
          placeholder="0.0"
          disabled={!isConnected || isPending || isConfirming}
          className="w-full bg-slate-900/50 border border-[#2d3748] rounded-lg py-3 px-4 pr-16 text-white text-base outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-slate-500"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
          {pool?.name?.split(' / ')[0] || 'TOKEN'}
        </span>
      </div>

      {pool && (
        <div className="bg-slate-900/30 rounded-lg p-3 mb-4">
          <p className="m-0 mb-1 text-sm text-slate-400">APR: {pool.apr}%</p>
          <p className="m-0 mb-1 text-sm text-slate-400">TVL: {pool.tvl}</p>
          <p className="m-0 text-sm text-slate-400 italic">{pool.description}</p>
        </div>
      )}

      <div className="mt-4">
        {!isConnected ? (
          <button disabled className="w-full bg-indigo-600 border-none rounded-lg py-3 px-6 text-white font-semibold cursor-not-allowed opacity-50">
            Connect Wallet
          </button>
        ) : needsApprove ? (
          <button 
            onClick={handleApprove}
            disabled={isApprovePending || !canStake}
            className="w-full bg-indigo-600 border-none rounded-lg py-3 px-6 text-white font-semibold transition-all hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isApprovePending ? 'Approving...' : 'Approve'}
          </button>
        ) : (
          <button 
            onClick={handleStake}
            disabled={!canStake || isPending || isConfirming}
            className="w-full bg-indigo-600 border-none rounded-lg py-3 px-6 text-white font-semibold transition-all hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Signing...' : isConfirming ? 'Confirming...' : 'Stake'}
          </button>
        )}
      </div>

      {isPending && <p className="mt-3 text-center text-sm text-slate-400">Please sign the transaction...</p>}
      {isConfirming && <p className="mt-3 text-center text-sm text-slate-400">Waiting for confirmation...</p>}
    </div>
  );
}

export default StakeAssetForm;
