import React from 'react';
import { useNavigate } from 'react-router-dom';

const StakingSuccess: React.FC = () => {
  const navigate = useNavigate();
  return (
    <main className="flex-1 flex items-center justify-center p-4 md:p-8">
      <div className="max-w-[560px] w-full flex flex-col items-center">
        {/* Success Icon */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full"></div>
          <div className="relative size-24 md:size-32 bg-primary rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(13,89,242,0.4)]">
            <span className="material-symbols-outlined text-white text-5xl md:text-6xl font-bold">check_circle</span>
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center mb-8">
          <h1 className="text-white tracking-tight text-3xl md:text-4xl font-extrabold leading-tight mb-3">Staking Successful!</h1>
          <p className="text-slate-400 text-lg font-medium leading-normal max-w-md mx-auto">Your assets are now secured and earning rewards on the network.</p>
        </div>

        {/* Transaction Summary */}
        <div className="w-full bg-[#182234] border border-white/10 rounded-xl overflow-hidden shadow-2xl mb-8">
          <div className="p-6 border-b border-white/5 bg-white/5">
            <h3 className="text-white font-bold text-lg">Transaction Summary</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-medium">Staked Amount</span>
              <div className="text-right">
                <p className="text-white text-xl font-bold">1,200.00 SOL</p>
                <p className="text-slate-500 text-sm">≈ $164,400.00 USD</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
              <div>
                <span className="text-slate-400 text-xs uppercase tracking-wider font-bold block mb-1">Estimated APY</span>
                <span className="text-primary text-xl font-extrabold">8.5%</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs uppercase tracking-wider font-bold block mb-1">Unlock Date</span>
                <span className="text-white text-lg font-bold">Oct 24, 2024</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-slate-400 text-xs uppercase tracking-wider font-bold">Transaction Hash</span>
              <div className="flex items-center justify-between bg-black/30 p-3 rounded-lg border border-white/5 group">
                <code className="text-slate-300 text-sm font-mono truncate mr-4">0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D...</code>
                <button className="text-primary hover:text-white transition-colors flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-lg">content_copy</span>
                  <span className="text-xs font-bold">Copy</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="px-6 py-4 bg-primary/5 flex items-center gap-3 mb-8 w-full">
          <span className="material-symbols-outlined text-primary text-xl">info</span>
          <p className="text-primary/90 text-sm font-medium">Rewards will start accruing in the next epoch (approx. 2h 14m).</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <button 
            className="flex-1 flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 bg-primary hover:bg-primary/90 text-white gap-2 text-base font-bold leading-normal transition-all shadow-lg shadow-primary/20"
            onClick={() => navigate('/')}
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span>View Dashboard</span>
          </button>
          <button className="flex-1 flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 bg-white/5 hover:bg-white/10 text-white border border-white/10 gap-2 text-base font-bold leading-normal transition-all">
            <span className="material-symbols-outlined">share</span>
            <span>Share Success</span>
          </button>
        </div>

        {/* Back Link */}
        <button 
          className="mt-8 text-slate-500 hover:text-white transition-colors text-sm font-bold flex items-center gap-1"
          onClick={() => navigate('/pools')}
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Marketplace
        </button>
      </div>
    </main>
  );
};

export default StakingSuccess;

