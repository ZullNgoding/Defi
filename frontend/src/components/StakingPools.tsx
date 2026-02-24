import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { samplePools, Pool } from './Dashboard';

const StakingPools: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Pools' },
    { id: 'stablecoins', label: 'Stablecoins' },
    { id: 'high-yield', label: 'High Yield' },
    { id: 'lst', label: 'LSTs' },
  ];

  const filteredPools = samplePools.filter(pool => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'stablecoins') return pool.type === 'stable';
    if (activeFilter === 'high-yield') return pool.type === 'high-yield';
    if (activeFilter === 'lst') return pool.type === 'lst';
    return true;
  });

  const getBadgeClass = (type: Pool['type']) => {
    switch (type) {
      case 'stable': return 'bg-emerald-500/10 text-emerald-500';
      case 'volatile': return 'bg-emerald-500/10 text-emerald-500';
      case 'high-yield': return 'bg-primary/20 text-primary';
      case 'lst': return 'bg-sky-500/10 text-sky-500';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getBadgeLabel = (type: Pool['type']) => {
    switch (type) {
      case 'stable': return 'Stablecoin';
      case 'volatile': return 'Stable/Volatile';
      case 'high-yield': return 'High Yield';
      case 'lst': return 'LST Pair';
      default: return 'Active';
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      {/* Hero Section */}
      <div className="mb-10">
        <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">Staking Pools</h2>
        <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
          Provide liquidity to StakeHub's secure smart contracts and earn competitive yields across multiple networks.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-6 mb-12">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">search</span>
          <input 
            className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" 
            placeholder="Search by asset, protocol, or address..." 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
          {filters.map((filter) => (
            <button 
              key={filter.id}
              className={`whitespace-nowrap px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                activeFilter === filter.id 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'bg-slate-900/50 border border-white/5 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPools.map((pool) => (
          <div 
            key={pool.id} 
            className="glass-card rounded-xl p-6 flex flex-col hover:border-primary/40 transition-all group cursor-pointer"
            onClick={() => navigate('/stake')}
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex -space-x-3">
                <div className="size-12 rounded-full border-2 border-[#182234] bg-slate-100 flex items-center justify-center overflow-hidden">
                  <img alt="Token 1" className="w-8 h-8" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB-6cfePSd_uBDkYSghuS8snXWkvqc2GEkcsgKwKShd0R5no9A5oZN3Vs6mL8dL7BWdzgOEZX_pY9OUjbW5D6_kK5FeJqvHXjOwGZl3qTrdT2nZV5IaUUr4G1Uomoj9QuuZc4H7Z6wX08JRKrpNloZqw9JxmN9-HtO53eZqnVzmi150R6tGykftsy01dg5sSjGncOSsDjAFNw7l1zwSaCu7uoyGEszZ1OoUtld5hFMGUxrNH9KqtZ0isFNVlp6r4e0_zBkpQ51Tt-U" />
                </div>
                <div className="size-12 rounded-full border-2 border-[#182234] bg-slate-900 flex items-center justify-center overflow-hidden">
                  <img alt="Token 2" className="w-8 h-8" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBZkYpaxcBU0fWCSpoN1_GypMpagQ3Xlw99NCXbIJriKewvq416CdyTff_iCaX5e2JGbbcfCL020zQFsE3gGmQD32Arro0A0Q6IdfyxdrtWynhb4t-MhjFDoulY9LzUZmKPj2Y_g6KYlIOND-rs-Ra9sk9ZDVWGQinY01qULK0ItSVIZa5dNHzYhzjIlJDIurZ_pffk1yZWwwItjlV9hBQ8jO8vbGCuVRgctpod4m1Jin0cpJT6IkU_jLxTiZznHl3UIgsxWdFdkUI" />
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getBadgeClass(pool.type)}`}>
                {getBadgeLabel(pool.type)}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">{pool.name}</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">{pool.description}</p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">APR</p>
                <p className="text-2xl font-black text-primary">{pool.apr}%</p>
              </div>
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">TVL</p>
                <p className="text-2xl font-black text-white">{pool.tvl}</p>
              </div>
            </div>
            <button className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02]">
              Stake Now
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        ))}
      </div>

      {/* Pagination or Load More */}
      <div className="mt-16 flex flex-col items-center">
        <p className="text-slate-500 text-sm mb-6 uppercase font-bold tracking-widest">Showing {filteredPools.length} of 24 pools</p>
        <button className="px-10 py-4 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-all">
          View All Pools
        </button>
      </div>
    </main>
  );
};

export default StakingPools;

