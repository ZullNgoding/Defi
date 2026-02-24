# THIS IS PROTOTYPE (For Learning web3 only)

# StakeHub - DeFi Staking Platform

A decentralized staking platform built on Ethereum that allows users to stake tokens and earn rewards. Users can create their own staking pools with custom token pairs and reward rates.

## Features

- **Staking Pools**: Stake tokens in various pools and earn SHUB rewards
- **Create Pools**: Any user can create custom staking pools by selecting token pairs and setting reward rates
- **Real-time Dashboard**: View TVL, APR, and your staked positions from on-chain data
- **Governance**: Participate in protocol governance through proposals and voting
- **Faucet**: Get test tokens for testing on testnet

## Tech Stack

- **Smart Contracts**: Solidity 0.8.24, OpenZeppelin
- **Frontend**: React, TypeScript, TailwindCSS, Vite
- **Web3**: Wagmi, Viem, Web3Modal
- **Testing**: Hardhat, Chai

## Project Structure

```
/
├── contracts/              # Smart contracts
│   ├── StakingPool.sol    # Main staking pool contract
│   ├── RewardToken.sol   # SHUB reward token
│   └── TestToken.sol     # Test ERC20 tokens
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom React hooks
│   │   └── contracts/   # Contract ABIs and types
│   └── public/           # Static assets
├── scripts/              # Deployment scripts
├── test/                 # Smart contract tests
└── hardhat.config.js    # Hardhat configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```
bash
npm install
```

2. Start a local blockchain:
```
bash
npx hardhat node
```

3. Deploy contracts to local network:
```
bash
npx hardhat run scripts/deploy.cjs --network localhost
```

4. Start the frontend:
```
bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```
env
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=your_sepolia_rpc_url
```

For the frontend, create `frontend/.env`:

```
env
VITE_STAKING_POOL_ADDRESS=your_staking_pool_address
VITE_REWARD_TOKEN_ADDRESS=your_reward_token_address
VITE_RPC_URL=http://localhost:8545
VITE_CHAIN_ID=31337
```

## Smart Contract Functions

### StakingPool

- `stake(uint256 _poolId, uint256 _amount)` - Stake tokens in a pool
- `withdraw(uint256 _poolId, uint256 _amount)` - Withdraw staked tokens
- `claimRewards(uint256 _poolId)` - Claim pending rewards
- `addPool(IERC20 _stakingToken, uint256 _rewardRate)` - Create a new staking pool (any user)
- `getPoolCount()` - Get total number of pools
- `getAPY(uint256 _poolId, address _user)` - Calculate APY for a user

### RewardToken (SHUB)

- `mint(address to, uint256 amount)` - Mint rewards (only StakingPool)
- `cap()` - Get maximum supply

## Pool Creation

Users can create their own pools by:

1. Connecting their wallet
2. Navigating to `/create-pool`
3. Selecting a token pair (or entering custom token address)
4. Setting the reward rate (SHUB tokens per second)
5. Confirming the transaction

The reward rate determines the APY - higher rates mean more rewards for stakers.

## Testing

Run smart contract tests:
```
bash
npx hardhat test
```

## Networks

The project supports:
- **Localhost** (Hardhat) - Chain ID 31337
- **Sepolia** - Testnet
- **BSC Testnet** - Testnet

## License

MIT
