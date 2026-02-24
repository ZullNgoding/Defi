import React, { useState } from 'react';

// Documentation sections
interface DocSection {
  id: string;
  title: string;
  icon: string;
  content: React.ReactNode;
}

const Documentation: React.FC = () => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const docSections: DocSection[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: 'rocket_launch',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">Welcome to StakeHub</h3>
            <p className="text-slate-400 leading-relaxed">
              StakeHub is a decentralized staking platform that allows you to earn rewards by staking your tokens. 
              Our platform offers multiple staking pools with competitive APYs, governance participation, and a seamless 
              user experience built on blockchain technology.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-medium text-white mb-2">Quick Start Guide</h4>
            <ol className="list-decimal list-slate-400 space-y-2 ml-4">
              <li className="text-slate-400">Connect your wallet (MetaMask, WalletConnect, etc.)</li>
              <li className="text-slate-400">Navigate to the Pools page to view available staking options</li>
              <li className="text-slate-400">Select a pool and stake your tokens</li>
              <li className="text-slate-400">Earn rewards automatically as you stake</li>
              <li className="text-slate-400">Claim your rewards anytime or withdraw your staked tokens</li>
            </ol>
          </div>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary">info</span>
              <div>
                <p className="text-white font-medium mb-1">First Time Staking?</p>
                <p className="text-slate-400 text-sm">
                  We recommend starting with a small amount to understand the platform. 
                  You can also participate in governance to shape the future of StakeHub!
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'staking',
      title: 'How Staking Works',
      icon: 'savings',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">Understanding Staking</h3>
            <p className="text-slate-400 leading-relaxed">
              Staking is the process of locking your tokens in a smart contract to support network operations 
              and earn rewards. In return, you receive staking rewards distributed from the protocol's reward pool.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background-dark rounded-lg p-4">
              <span className="material-symbols-outlined text-green-400 text-2xl mb-2">trending_up</span>
              <h4 className="text-white font-medium mb-1">Earn Rewards</h4>
              <p className="text-slate-400 text-sm">
                Earn competitive APY on your staked tokens. Rewards are distributed automatically and can be claimed anytime.
              </p>
            </div>
            <div className="bg-background-dark rounded-lg p-4">
              <span className="material-symbols-outlined text-blue-400 text-2xl mb-2">security</span>
              <h4 className="text-white font-medium mb-1">Secure & Transparent</h4>
              <p className="text-slate-400 text-sm">
                All transactions are recorded on-chain and verified by our audited smart contracts.
              </p>
            </div>
            <div className="bg-background-dark rounded-lg p-4">
              <span className="material-symbols-outlined text-purple-400 text-2xl mb-2">group</span>
              <h4 className="text-white font-medium mb-1">Governance Rights</h4>
              <p className="text-slate-400 text-sm">
                Stakers get voting rights on protocol proposals and can delegate their voting power.
              </p>
            </div>
            <div className="bg-background-dark rounded-lg p-4">
              <span className="material-symbols-outlined text-orange-400 text-2xl mb-2">flexible</span>
              <h4 className="text-white font-medium mb-1">Flexible Withdrawal</h4>
              <p className="text-slate-400 text-sm">
                Withdraw your staked tokens anytime. No lock-up periods or penalties.
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-medium text-white mb-2">APY Calculation</h4>
            <div className="bg-background-dark rounded-lg p-4 font-mono text-sm">
              <p className="text-slate-400">
                APY = (1 + r/n)^n - 1
              </p>
              <p className="text-slate-500 mt-2 text-xs">
                Where r = annual reward rate, n = number of compounding periods per year
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'governance',
      title: 'Governance',
      icon: 'how_to_vote',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">DAO Governance</h3>
            <p className="text-slate-400 leading-relaxed">
              StakeHub is governed by a Decentralized Autonomous Organization (DAO). Token holders have the power 
              to propose and vote on protocol changes, parameter updates, and treasury management.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-medium text-white mb-3">How to Participate</h4>
            <ol className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-sm">1</span>
                <div>
                  <p className="text-white">Stake Tokens</p>
                  <p className="text-slate-400 text-sm">Stake your tokens to earn voting power</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-sm">2</span>
                <div>
                  <p className="text-white">Delegate Votes</p>
                  <p className="text-slate-400 text-sm">Delegate your voting power to yourself or a trusted delegate</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-sm">3</span>
                <div>
                  <p className="text-white">Submit Proposals</p>
                  <p className="text-slate-400 text-sm">Create proposals to improve the protocol (requires minimum token threshold)</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-sm">4</span>
                <div>
                  <p className="text-white">Vote on Proposals</p>
                  <p className="text-slate-400 text-sm">Vote on active proposals to shape the future of StakeHub</p>
                </div>
              </li>
            </ol>
          </div>

          <div>
            <h4 className="text-lg font-medium text-white mb-3">Proposal Types</h4>
            <div className="space-y-2">
              {[
                { type: 'Parameter Changes', desc: 'Modify staking rewards, pool limits, or other protocol parameters' },
                { type: 'Treasury', desc: 'Manage protocol treasury funds and grants' },
                { type: 'Upgrades', desc: 'Smart contract upgrades and protocol improvements' },
                { type: 'Emergency', desc: 'Emergency measures for protocol security' }
              ].map((item, index) => (
                <div key={index} className="bg-background-dark rounded-lg p-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">description</span>
                  <div>
                    <p className="text-white text-sm font-medium">{item.type}</p>
                    <p className="text-slate-400 text-xs">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'security',
      title: 'Security',
      icon: 'shield',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">Security Measures</h3>
            <p className="text-slate-400 leading-relaxed">
              Security is our top priority. We've implemented multiple layers of protection to ensure your funds are safe.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-background-dark rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-green-400">verified</span>
                <h4 className="text-white font-medium">Audited Smart Contracts</h4>
              </div>
              <p className="text-slate-400 text-sm">
                Our smart contracts have been audited by leading blockchain security firms. Audit reports are available in our documentation.
              </p>
            </div>

            <div className="bg-background-dark rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-blue-400">lock</span>
                <h4 className="text-white font-medium">Reentrancy Protection</h4>
              </div>
              <p className="text-slate-400 text-sm">
                All staking functions use OpenZeppelin's ReentrancyGuard to prevent reentrancy attacks.
              </p>
            </div>

            <div className="bg-background-dark rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-purple-400">admin_panel_settings</span>
                <h4 className="text-white font-medium">Access Control</h4>
              </div>
              <p className="text-slate-400 text-sm">
                Role-based access control ensures only authorized addresses can execute sensitive operations.
              </p>
            </div>

            <div className="bg-background-dark rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-orange-400">pause_circle</span>
                <h4 className="text-white font-medium">Emergency Pause</h4>
              </div>
              <p className="text-slate-400 text-sm">
                The protocol can be paused in case of emergencies, allowing the team to respond to security threats.
              </p>
            </div>
          </div>

          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-red-400">warning</span>
              <div>
                <p className="text-white font-medium mb-1">Disclaimer</p>
                <p className="text-slate-400 text-sm">
                  DeFi investments carry inherent risks. Always do your own research before staking. 
                  Smart contracts are unaudited in testnet phase.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'faq',
      title: 'FAQ',
      icon: 'help',
      content: (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white mb-4">Frequently Asked Questions</h3>
          
          {[
            {
              q: 'What is staking?',
              a: 'Staking is locking your cryptocurrencies in a smart contract to support network operations and earn rewards. In StakeHub, you stake tokens to earn a share of the protocol revenue.'
            },
            {
              q: 'How are rewards calculated?',
              a: 'Rewards are calculated based on the amount you stake and the pool\'s reward rate. The longer you stake, the more rewards you accumulate. Rewards can be claimed at any time.'
            },
            {
              q: 'Can I withdraw my staked tokens anytime?',
              a: 'Yes! Unlike some staking platforms, StakeHub allows you to withdraw your staked tokens at any time without any penalties or lock-up periods.'
            },
            {
              q: 'What wallets can I use?',
              a: 'StakeHub supports MetaMask, WalletConnect, Coinbase Wallet, and other popular Web3 wallets. Simply connect your wallet to get started.'
            },
            {
              q: 'Is there a minimum staking amount?',
              a: 'No, there is no minimum staking amount. You can stake any amount of tokens, no matter how small.'
            },
            {
              q: 'How do I participate in governance?',
              a: 'Stake tokens to earn voting power. You can vote directly on proposals or delegate your votes to a trusted representative.'
            },
            {
              q: 'Are the contracts audited?',
              a: 'Yes, our smart contracts have been audited by leading blockchain security firms. However, always exercise caution when using any DeFi protocol.'
            },
            {
              q: 'What happens if I disconnect my wallet?',
              a: 'Your funds remain safe in the smart contract. Simply reconnect your wallet to view your staked positions and claim rewards.'
            }
          ].map((faq, index) => (
            <div key={index} className="bg-background-dark rounded-lg overflow-hidden">
              <button
                className="w-full px-4 py-3 flex items-center justify-between text-left"
                onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
              >
                <span className="text-white font-medium">{faq.q}</span>
                <span className="material-symbols-outlined text-slate-400">
                  {expandedFAQ === index ? 'remove' : 'add'}
                </span>
              </button>
              {expandedFAQ === index && (
                <div className="px-4 pb-3">
                  <p className="text-slate-400 text-sm">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )
    },
    {
      id: 'support',
      title: 'Support',
      icon: 'support_agent',
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">Get Help</h3>
            <p className="text-slate-400 leading-relaxed">
              Need help? We're here to assist you. Reach out through any of the following channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a href="#" className="bg-background-dark rounded-lg p-4 hover:bg-border-dark transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-blue-400">chat</span>
                <h4 className="text-white font-medium">Discord</h4>
              </div>
              <p className="text-slate-400 text-sm">Join our community and get help from our team</p>
            </a>
            <a href="#" className="bg-background-dark rounded-lg p-4 hover:bg-border-dark transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-sky-400">tag</span>
                <h4 className="text-white font-medium">Twitter</h4>
              </div>
              <p className="text-slate-400 text-sm">Follow us for latest updates and announcements</p>
            </a>
            <a href="#" className="bg-background-dark rounded-lg p-4 hover:bg-border-dark transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-gray-400">forum</span>
                <h4 className="text-white font-medium">Forum</h4>
              </div>
              <p className="text-slate-400 text-sm">Discuss ideas and proposals with the community</p>
            </a>
            <a href="#" className="bg-background-dark rounded-lg p-4 hover:bg-border-dark transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-green-400">email</span>
                <h4 className="text-white font-medium">Email</h4>
              </div>
              <p className="text-slate-400 text-sm">Contact our team for business inquiries</p>
            </a>
          </div>

          <div className="bg-background-dark rounded-lg p-6">
            <h4 className="text-white font-medium mb-4">Send us a Message</h4>
            <form className="space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full bg-card-dark border border-border-dark rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-primary"
              />
              <input
                type="email"
                placeholder="Your Email"
                className="w-full bg-card-dark border border-border-dark rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-primary"
              />
              <textarea
                placeholder="Your Message"
                rows={4}
                className="w-full bg-card-dark border border-border-dark rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-primary resize-none"
              />
              <button
                type="button"
                className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-2 rounded-lg transition-colors"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      )
    }
  ];

  const activeContent = docSections.find(s => s.id === activeSection);

  return (
    <div className="min-h-screen bg-background-dark p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Documentation</h1>
          <p className="text-slate-400">Everything you need to know about StakeHub</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-card-dark border border-border-dark rounded-xl p-4 sticky top-24">
              <h3 className="text-white font-medium mb-4 px-2">Contents</h3>
              <nav className="space-y-1">
                {docSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-slate-400 hover:text-white hover:bg-background-dark'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">{section.icon}</span>
                    <span className="text-sm font-medium">{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-card-dark border border-border-dark rounded-xl p-6 lg:p-8">
              {activeContent && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-primary text-2xl">{activeContent.icon}</span>
                    <h2 className="text-2xl font-bold text-white">{activeContent.title}</h2>
                  </div>
                  {activeContent.content}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Documentation;

