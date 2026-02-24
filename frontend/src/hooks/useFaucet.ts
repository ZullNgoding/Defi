import { useCallback } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, isAddress, Address } from 'viem';
import { TEST_TOKEN_ABI, CONTRACT_ADDRESSES } from '../contracts/types';

// Helper to get safe address
function getSafeAddress(address: string | undefined): Address {
  if (!address || !isAddress(address)) {
    return '0x0000000000000000000000000000000000000000';
  }
  return address as Address;
}

interface UseFaucetReturn {
  mintTokens: () => void;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash: string | null;
  reset: () => void;
}

export function useFaucet(): UseFaucetReturn {
  const { address } = useAccount();
  const safeAddress = getSafeAddress(address);

  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset: writeReset,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const mintTokens = useCallback(() => {
    if (!safeAddress || safeAddress === '0x0000000000000000000000000000000000000000') {
      console.error('No wallet connected');
      return;
    }

    writeContract({
      address: CONTRACT_ADDRESSES.testToken,
      abi: TEST_TOKEN_ABI,
      functionName: 'faucet',
      args: [safeAddress] as const,
    });
  }, [writeContract, safeAddress]);

  const reset = useCallback(() => {
    writeReset();
  }, [writeReset]);

  return {
    mintTokens,
    isPending,
    isConfirming,
    isConfirmed,
    error: error as Error | null,
    txHash: hash || null,
    reset,
  };
}
