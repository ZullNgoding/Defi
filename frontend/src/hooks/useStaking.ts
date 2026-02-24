import { useState, useCallback, useEffect } from 'react';
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt, useChainId } from 'wagmi';
import { parseEther, formatEther, Address, isAddress } from 'viem';
import { STAKING_POOL_ABI, ERC20_ABI, CONTRACT_ADDRESSES, PoolData } from '../contracts/types';

// Sample pool data for display (in production, this would come from the contract)
export const SAMPLE_POOLS: PoolData[] = [
  {
    id: 0,
    name: 'USDC / ETH',
    stakingToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    rewardRate: 100000000000000000n,
    totalStaked: 45200000000000000000n,
    tvl: '$45.2M',
    apr: 12.5,
    type: 'volatile',
    description: 'Low risk, high liquidity pair for consistent returns across all market cycles.',
  },
  {
    id: 1,
    name: 'STAKE / SOL',
    stakingToken: '0x0000000000000000000000000000000000000000',
    rewardRate: 482000000000000000n,
    totalStaked: 12800000000000000000n,
    tvl: '$12.8M',
    apr: 48.2,
    type: 'high-yield',
    description: 'Maximize rewards by staking StakeHub native tokens paired with Solana.',
  },
  {
    id: 2,
    name: 'USDT / DAI',
    stakingToken: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    rewardRate: 64000000000000000n,
    totalStaked: 89100000000000000000n,
    tvl: '$89.1M',
    apr: 6.4,
    type: 'stable',
    description: 'Conservative staking with minimal impermanent loss risk for stable value storage.',
  },
  {
    id: 3,
    name: 'stETH / ETH',
    stakingToken: '0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84',
    rewardRate: 89000000000000000n,
    totalStaked: 156400000000000000000n,
    tvl: '$156.4M',
    apr: 8.9,
    type: 'lst',
    description: 'Optimized liquid staking token pair with enhanced yields from dual sources.',
  },
];

interface UseStakeReturn {
  stake: (poolId: number, amount: string) => void;
  withdraw: (poolId: number, amount: string) => void;
  claimRewards: (poolId: number) => void;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash: string | null;
  reset: () => void;
}

// Type definitions for contract read operations
interface UserInfoResult {
  amount: bigint;
  rewardDebt: bigint;
  pendingRewards: bigint;
}

// Helper function to safely convert to bigint
function safeBigInt(value: unknown): bigint {
  if (value === undefined || value === null) {
    return 0n;
  }
  
  // Handle empty object case
  if (typeof value === 'object' && !Array.isArray(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0) {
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

// Helper function to get safe address
function getSafeAddress(address: string | undefined): Address {
  if (!address || !isAddress(address)) {
    return '0x0000000000000000000000000000000000000000';
  }
  return address as Address;
}

// Helper function to parse userInfo tuple
function parseUserInfo(data: unknown): UserInfoResult {
  if (!Array.isArray(data) || data.length < 3) {
    return { amount: 0n, rewardDebt: 0n, pendingRewards: 0n };
  }
  
  return {
    amount: safeBigInt(data[0]),
    rewardDebt: safeBigInt(data[1]),
    pendingRewards: safeBigInt(data[2]),
  };
}

export function useStake(): UseStakeReturn {
  const { address } = useAccount();
  const chainId = useChainId();
  
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const { 
    writeContract, 
    isPending, 
    data: writeData,
    error: writeError,
    reset: resetWrite 
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash ? txHash as `0x${string}` : undefined,
  });

  // Reset when write contract state changes
  useEffect(() => {
    if (writeData) {
      setTxHash(writeData);
    }
  }, [writeData]);

  useEffect(() => {
    if (writeError) {
      setError(writeError);
    }
  }, [writeError]);

  const stake = useCallback((poolId: number, amount: string) => {
    if (!address) {
      setError(new Error('Wallet not connected'));
      return;
    }
    
    try {
      setError(null);
      writeContract({
        address: CONTRACT_ADDRESSES.stakingPool,
        abi: STAKING_POOL_ABI,
        functionName: 'stake',
        args: [BigInt(poolId), parseEther(amount)] as const,
      });
    } catch (err) {
      setError(err as Error);
    }
  }, [address, writeContract]);

  const withdraw = useCallback((poolId: number, amount: string) => {
    if (!address) {
      setError(new Error('Wallet not connected'));
      return;
    }
    
    try {
      setError(null);
      writeContract({
        address: CONTRACT_ADDRESSES.stakingPool,
        abi: STAKING_POOL_ABI,
        functionName: 'withdraw',
        args: [BigInt(poolId), parseEther(amount)] as const,
      });
    } catch (err) {
      setError(err as Error);
    }
  }, [address, writeContract]);

  const claimRewards = useCallback((poolId: number) => {
    if (!address) {
      setError(new Error('Wallet not connected'));
      return;
    }
    
    try {
      setError(null);
      writeContract({
        address: CONTRACT_ADDRESSES.stakingPool,
        abi: STAKING_POOL_ABI,
        functionName: 'claimRewards',
        args: [BigInt(poolId)] as const,
      });
    } catch (err) {
      setError(err as Error);
    }
  }, [address, writeContract]);

  const reset = useCallback(() => {
    setTxHash(null);
    setError(null);
    resetWrite();
  }, [resetWrite]);

  return {
    stake,
    withdraw,
    claimRewards,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    txHash,
    reset,
  };
}

// Hook to get user's staked amount and pending rewards for a pool
export function useUserStake(poolId: number) {
  const { address } = useAccount();
  
  const userAddress = getSafeAddress(address);
  const poolIdBigInt = BigInt(poolId);

  const { data: userInfoData, isLoading: isLoadingUserInfo, refetch: refetchUserInfo } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'userInfo',
    args: [poolIdBigInt, userAddress] as const,
    query: {
      enabled: true,
    },
  });

  const { data: pendingRewardsData, isLoading: isLoadingPending, refetch: refetchPending } = useReadContract({
    address: CONTRACT_ADDRESSES.stakingPool,
    abi: STAKING_POOL_ABI,
    functionName: 'pendingRewards',
    args: [poolIdBigInt, userAddress] as const,
    query: {
      enabled: true,
    },
  });

  // Parse userInfo data with proper type safety
  const userInfo = parseUserInfo(userInfoData);
  const pendingRewards = safeBigInt(pendingRewardsData);

  return {
    amount: userInfo.amount,
    rewardDebt: userInfo.rewardDebt,
    pendingRewards: pendingRewards,
    isLoading: isLoadingUserInfo || isLoadingPending,
    refetch: async () => {
      await Promise.all([refetchUserInfo(), refetchPending()]);
    },
  };
}

// Hook to get token balance
export function useTokenBalance(tokenAddress: string) {
  const { address } = useAccount();

  const safeAddress = getSafeAddress(address);

  const { data: balanceData, isLoading, refetch } = useReadContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [safeAddress] as const,
    query: {
      enabled: isAddress(tokenAddress),
    },
  });

  // Safely handle balance data
  const balance = balanceData && typeof balanceData === 'bigint' ? balanceData : 0n;

  return {
    balance: balance,
    formattedBalance: balanceData && typeof balanceData === 'bigint' ? formatEther(balanceData) : '0',
    isLoading,
    refetch,
  };
}

// Hook to approve token spending
export function useApproveToken() {
  const { writeContract, isPending, isSuccess, error, reset } = useWriteContract();

  const approve = useCallback((tokenAddress: string, spenderAddress: string, amount: string) => {
    if (!isAddress(tokenAddress) || !isAddress(spenderAddress)) {
      console.error('Invalid address provided');
      return;
    }
    
    writeContract({
      address: tokenAddress as `0x${string}`,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [spenderAddress as `0x${string}`, parseEther(amount)] as const,
    });
  }, [writeContract]);

  return { approve, isPending, isSuccess, error, reset };
}

// Hook to check token allowance
export function useAllowance(tokenAddress: string, spenderAddress: string) {
  const { address } = useAccount();

  const safeAddress = getSafeAddress(address);
  const safeSpenderAddress = getSafeAddress(spenderAddress);

  const { data: allowanceData, isLoading, refetch } = useReadContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [safeAddress, safeSpenderAddress] as const,
    query: {
      enabled: isAddress(tokenAddress) && isAddress(spenderAddress),
    },
  });

  // Safely handle allowance data
  const allowance = allowanceData && typeof allowanceData === 'bigint' ? allowanceData : 0n;

  return {
    allowance: allowance,
    formattedAllowance: allowanceData && typeof allowanceData === 'bigint' ? formatEther(allowanceData) : '0',
    isLoading,
    refetch,
  };
}