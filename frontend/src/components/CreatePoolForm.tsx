import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { isAddress } from 'viem';
import { useCreatePool } from '../hooks/useCreatePool';

// Popular token addresses for selection
const POPULAR_TOKENS = [
  { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', symbol: 'USDC', name: 'USD Coin' },
  { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', symbol: 'USDT', name: 'Tether USD' },
  { address: '0x6B175474E89094C44Da98b954EeshrtCd3E421A0', symbol: 'DAI', name: 'Dai Stablecoin' },
  { address: '0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84', symbol: 'stETH', name: 'Lido Staked ETH' },
  { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum' },
];

const CreatePoolForm: React.FC = () => {
  const { address, isConnected } = useAccount();
  const [stakingToken, setStakingToken] = useState('');
  const [rewardRate, setRewardRate] = useState('');
  const [customToken, setCustomToken] = useState('');
  const [useCustomToken, setUseCustomToken] = useState(false);

  const { createPool, isPending, isConfirming, isConfirmed, error, txHash, reset } = useCreatePool();

  const selectedToken = useCustomToken 
    ? customToken 
    : stakingToken;

  const handleTokenSelect = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'custom') {
      setUseCustomToken(true);
    } else {
      setUseCustomToken(false);
      setStakingToken(value);
    }
  }, []);

  const handleCreatePool = useCallback(() => {
    if (!selectedToken || !rewardRate) return;
    
    const tokenAddress = useCustomToken ? customToken : stakingToken;
    if (!isAddress(tokenAddress)) {
      alert('Invalid token address');
      return;
    }
    
    createPool(tokenAddress, rewardRate);
  }, [selectedToken, rewardRate, useCustomToken, customToken, stakingToken, createPool]);

  const isValid = selectedToken && rewardRate && parseFloat(rewardRate) > 0;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-card-dark border border-border-dark rounded-xl p-6">
        <h2 className="text-2xl font-bold mb-2">Create Yield Farm Pool</h2>
        <p className="text-slate-400 mb-6">Create a yield farming pool to earn SHUB tokens. Users stake their tokens and receive SHUB as rewards.</p>

        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-lg">
            <p className="text-red-500 text-sm">{error.message}</p>
            <button onClick={reset} className="text-red-400 text-xs mt-2 underline">Dismiss</button>
          </div>
        )}

        {isConfirmed && (
          <div className="mb-4 p-4 bg-green-500/10 border border-green-500 rounded-lg">
            <p className="text-green-500 text-sm">Pool created successfully!</p>
            <p className="text-green-400 text-xs mt-1">Tx: {txHash}</p>
            <button onClick={reset} className="text-green-400 text-xs mt-2 underline">Create Another</button>
          </div>
        )}

        <div className="space-y-4">
          {/* Token Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Staking Token</label>
            {!useCustomToken ? (
              <select
                value={stakingToken}
                onChange={handleTokenSelect}
                className="w-full bg-background-dark/50 border border-border-dark rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary outline-none text-white"
              >
                <option value="">Select a token</option>
                {POPULAR_TOKENS.map((token) => (
                  <option key={token.address} value={token.address}>
                    {token.symbol} - {token.name}
                  </option>
                ))}
                <option value="custom">Custom Token Address</option>
              </select>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={customToken}
                  onChange={(e) => setCustomToken(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-background-dark/50 border border-border-dark rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary outline-none text-white font-mono text-sm"
                />
                <button
                  onClick={() => setUseCustomToken(false)}
                  className="text-primary text-sm hover:underline"
                >
                  ← Select from popular tokens
                </button>
              </div>
            )}
          </div>

          {/* Reward Rate */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">SHUB Reward Rate (per second)</label>
            <div className="relative">
              <input
                type="number"
                value={rewardRate}
                onChange={(e) => setRewardRate(e.target.value)}
                placeholder="0.0001"
                min="0"
                step="0.000000000000000001"
                className="w-full bg-background-dark/50 border border-border-dark rounded-lg py-3 px-4 focus:ring-1 focus:ring-primary outline-none text-white"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                SHUB/sec
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              The amount of SHUB tokens distributed per second to stakers.
            </p>
          </div>

          {/* APR Preview */}
          {rewardRate && parseFloat(rewardRate) > 0 && (
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm text-slate-400">Estimated Annual Reward</p>
              <p className="text-2xl font-bold text-primary">
                {((parseFloat(rewardRate) * 31536000) * 100).toFixed(2)}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                SHUB tokens earned per year (based on 1 ETH staked)
              </p>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleCreatePool}
            disabled={!isConnected || !isValid || isPending || isConfirming}
            className="w-full py-4 bg-primary hover:bg-primary/90 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-xl text-white font-bold text-lg transition-all"
          >
            {!isConnected 
              ? 'Connect Wallet' 
              : isPending 
                ? 'Sign Transaction...' 
                : isConfirming 
                  ? 'Confirming...' 
                  : 'Create Yield Farm Pool'}
          </button>

          {!isConnected && (
            <p className="text-center text-slate-400 text-sm">
              Please connect your wallet to create a yield farm pool.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePoolForm;
