import React from 'react';
import { useAccount } from 'wagmi';
import { useFaucet } from '../hooks/useFaucet';
import { useTokenBalance } from '../hooks/useStaking';
import { CONTRACT_ADDRESSES } from '../contracts/types';

const Faucet: React.FC = () => {
  const { isConnected } = useAccount();
  const {
    mintTokens,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    txHash,
    reset,
  } = useFaucet();

  // Get user's TEST token balance
  const { formattedBalance, refetch } = useTokenBalance(CONTRACT_ADDRESSES.testToken);

  const handleMint = () => {
    mintTokens();
  };

  // Refresh balance after successful mint
  React.useEffect(() => {
    if (isConfirmed) {
      setTimeout(() => {
        refetch();
      }, 2000);
    }
  }, [isConfirmed, refetch]);

  // Check if error is a rejection/cancellation
  const isRejectionError = error?.message?.includes('rejected') || 
                           error?.message?.includes('canceled') || 
                           error?.message?.includes('user rejected');

  return (
    <div className="min-h-screen bg-background-dark p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-card-dark border border-border-dark rounded-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Token Faucet</h1>
            <p className="text-slate-400">
              Get free TEST tokens for testing the DeFi staking platform
            </p>
          </div>

          {/* Token Info */}
          <div className="bg-background-dark/50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Your TEST Balance:</span>
              <span className="text-white font-bold text-xl">
                {formattedBalance || '0'} TEST
              </span>
            </div>
          </div>

          {/* Faucet Action */}
          {!isConnected ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-4">Connect your wallet to get TEST tokens</p>
              <div className="inline-block px-6 py-3 bg-white/10 rounded-lg text-slate-400">
                Wallet Not Connected
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Faucet Button */}
              <button
                onClick={handleMint}
                disabled={isPending || isConfirming}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                  isPending || isConfirming
                    ? 'bg-gray-600 cursor-not-allowed text-gray-400'
                    : 'bg-primary hover:bg-primary/80 text-white'
                }`}
              >
                {isPending ? 'Signing...' : isConfirming ? 'Minting...' : '🎉 Get 1000 TEST'}
              </button>

              {/* Amount Info */}
              <p className="text-center text-sm text-slate-500">
                Click to receive 1000 TEST tokens
              </p>

              {/* Success Message */}
              {isConfirmed && (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
                  <p className="text-green-400 text-center font-bold">
                    ✅ Successfully minted 1000 TEST tokens!
                  </p>
                  {txHash && (
                    <p className="text-green-400/70 text-xs text-center mt-2 break-all">
                      TX: {txHash}
                    </p>
                  )}
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-center font-bold">
                    ❌ {isRejectionError ? 'failed to claim faucet' : error.message}
                  </p>
                  <button
                    onClick={reset}
                    className="mt-2 text-sm text-red-400/70 hover:text-red-400"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Token Contract Info */}
          <div className="mt-8 pt-6 border-t border-border-dark">
            <p className="text-xs text-slate-500 text-center">
              Token Contract: <span className="font-mono">{CONTRACT_ADDRESSES.testToken}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Faucet;
