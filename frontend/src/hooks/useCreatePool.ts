import { useState, useCallback, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { isAddress } from 'viem';
import { STAKING_POOL_ABI, CONTRACT_ADDRESSES } from '../contracts/types';

interface UseCreatePoolReturn {
  createPool: (stakingToken: string, rewardRate: string) => void;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash: string | null;
  reset: () => void;
}

export function useCreatePool(): UseCreatePoolReturn {
  const { address } = useAccount();
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const { writeContract, isPending, data: writeData, error: writeError, reset: resetWrite } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash ? txHash as `0x${string}` : undefined,
  });

  useEffect(() => { if (writeData) setTxHash(writeData); }, [writeData]);
  useEffect(() => { if (writeError) setError(writeError); }, [writeError]);

  const createPool = useCallback((stakingToken: string, rewardRate: string) => {
    if (!address) { setError(new Error('Wallet not connected')); return; }
    if (!isAddress(stakingToken)) { setError(new Error('Invalid staking token address')); return; }
    try {
      setError(null);
      // Parse rewardRate as raw bigint (in wei) - the reward rate is per second in wei
      // e.g., "0.0001" becomes 100000000000000 (0.0001 * 10^18)
      const rewardRateFloat = parseFloat(rewardRate);
      if (isNaN(rewardRateFloat) || rewardRateFloat <= 0) {
        setError(new Error('Invalid reward rate'));
        return;
      }
      const rewardRateWei = BigInt(Math.floor(rewardRateFloat * 1e18));
      writeContract({
        address: CONTRACT_ADDRESSES.stakingPool,
        abi: STAKING_POOL_ABI,
        functionName: 'addPool',
        args: [stakingToken as `0x${string}`, rewardRateWei] as const,
      });
    } catch (err) { setError(err as Error); }
  }, [address, writeContract]);

  const reset = useCallback(() => { setTxHash(null); setError(null); resetWrite(); }, [resetWrite]);

  return { createPool, isPending, isConfirming, isConfirmed, error, txHash, reset };
}
