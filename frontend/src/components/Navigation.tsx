import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomWalletButton } from './WalletButton';

// Navigation Component
const Navigation: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <header className="sticky top-0 z-50 border-b border-border-dark glass-effect">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white cursor-pointer" onClick={() => navigate('/')}>
              <span className="material-symbols-outlined text-xl">token</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight cursor-pointer" onClick={() => navigate('/')}>StakeHub</h1>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-sm font-semibold text-primary" href="#" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Dashboard</a>
            <a className="text-sm font-medium text-slate-400 hover:text-white transition-colors" href="#" onClick={(e) => { e.preventDefault(); navigate('/pools'); }}>Pools</a>
            <a className="text-sm font-medium text-slate-400 hover:text-white transition-colors" href="#" onClick={(e) => { e.preventDefault(); navigate('/governance'); }}>Governance</a>
            <a className="text-sm font-medium text-slate-400 hover:text-white transition-colors" href="#" onClick={(e) => { e.preventDefault(); navigate('/docs'); }}>Docs</a>
            <a className="text-sm font-medium text-accent-green hover:text-white transition-colors" href="#" onClick={(e) => { e.preventDefault(); navigate('/faucet'); }}>Faucet</a>
          </nav>
          <div className="flex items-center gap-4">
            <CustomWalletButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navigation;
