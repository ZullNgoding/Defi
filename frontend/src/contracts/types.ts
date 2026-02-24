import { Address, Abi } from 'viem';

// ============================================
// Pool Structure dari Smart Contract Solidity
// ============================================

export interface Pool {
  stakingToken: Address;
  rewardRate: bigint;
  totalStaked: bigint;
  lastUpdateTime: bigint;
  rewardPerTokenStored: bigint;
}

export interface PoolInput {
  stakingToken: Address;
  rewardRate: bigint;
}

// ============================================
// User Info Structure dari Smart Contract
// ============================================

export interface UserInfo {
  amount: bigint;
  rewardDebt: bigint;
  pendingRewards: bigint;
}

export interface UserInfoInput {
  amount: bigint;
  rewardDebt: bigint;
}

// ============================================
// Pool Data untuk Tampilan UI
// ============================================

export interface PoolData {
  id: number;
  name: string;
  stakingToken: string;
  rewardRate: bigint;
  totalStaked: bigint;
  tvl: string;
  apr: number;
  type: PoolType;
  description: string;
}

export type PoolType = 'stable' | 'volatile' | 'high-yield' | 'lst';

// ============================================
// User Staking Data
// ============================================

export interface UserStakeData {
  amount: bigint;
  pendingRewards: bigint;
  rewardDebt: bigint;
}

export interface UserStakeDataInput {
  amount: bigint;
  rewardDebt: bigint;
}

// ============================================
// Event Types
// ============================================

export interface StakedEvent {
  user: Address;
  poolId: bigint;
  amount: bigint;
}

export interface WithdrawnEvent {
  user: Address;
  poolId: bigint;
  amount: bigint;
}

export interface RewardClaimedEvent {
  user: Address;
  poolId: bigint;
  amount: bigint;
}

export interface PoolAddedEvent {
  poolId: bigint;
  stakingToken: Address;
  rewardRate: bigint;
}

export type StakingEvent = 
  | StakedEvent 
  | WithdrawnEvent 
  | RewardClaimedEvent 
  | PoolAddedEvent;

// ============================================
// Contract Addresses - Environment Configurable
// ============================================

// Get contract addresses from environment variables with fallbacks
const getContractAddress = (envVar: string, fallback: string): `0x${string}` => {
  const address = process.env[envVar];
  if (address && address.startsWith('0x') && address.length === 42) {
    return address as `0x${string}`;
  }
  return fallback as `0x${string}`;
};

export const CONTRACT_ADDRESSES = {
  stakingPool: getContractAddress('STAKING_POOL_ADDRESS', '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'),
  rewardToken: getContractAddress('REWARD_TOKEN_ADDRESS', '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512'),
  testToken: getContractAddress('TEST_TOKEN_ADDRESS', '0x5FbDB2315678afecb367f032d93F642f64180aa3'),
} as const;

export type ContractName = keyof typeof CONTRACT_ADDRESSES;

// ============================================
// ABI Fragments - Staking Pool Contract
// ============================================

export const STAKING_POOL_ABI: Abi = [
  {
    name: 'stake',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: '_poolId', type: 'uint256' },
      { name: '_amount', type: 'uint256' }
    ],
    outputs: []
  },
  {
    name: 'withdraw',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: '_poolId', type: 'uint256' },
      { name: '_amount', type: 'uint256' }
    ],
    outputs: []
  },
  {
    name: 'claimRewards',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: '_poolId', type: 'uint256' }
    ],
    outputs: []
  },
  {
    name: 'pendingRewards',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: '_poolId', type: 'uint256' },
      { name: '_user', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'pools',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: '', type: 'uint256' }
    ],
    outputs: [
      { name: 'stakingToken', type: 'address' },
      { name: 'rewardRate', type: 'uint256' },
      { name: 'totalStaked', type: 'uint256' },
      { name: 'lastUpdateTime', type: 'uint256' },
      { name: 'rewardPerTokenStored', type: 'uint256' }
    ]
  },
  {
    name: 'userInfo',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: '', type: 'uint256' },
      { name: '', type: 'address' }
    ],
    outputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'rewardDebt', type: 'uint256' },
      { name: 'pendingRewards', type: 'uint256' }
    ]
  },
  {
    name: 'getPoolCount',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'getAPY',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: '_poolId', type: 'uint256' },
      { name: '_user', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'addPool',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: '_stakingToken', type: 'address' },
      { name: '_rewardRate', type: 'uint256' }
    ],
    outputs: []
  },
  {
    name: 'rewardToken',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'address' }
    ]
  }
] as const;

// ============================================
// ABI Fragments - ERC20 Token Contract
// ============================================

export const ERC20_ABI: Abi = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'account', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [
      { name: '', type: 'bool' }
    ]
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [
      { name: '', type: 'bool' }
    ]
  },
  {
    name: 'transferFrom',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [
      { name: '', type: 'bool' }
    ]
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'uint8' }
    ]
  },
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'string' }
    ]
  },
  {
    name: 'name',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'string' }
    ]
  }
] as const;

// ============================================
// ABI Fragments - TestToken Contract (Faucet)
// ============================================

export const TEST_TOKEN_ABI: Abi = [
  {
    name: 'faucet',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' }
    ],
    outputs: []
  },
  {
    name: 'mint',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: []
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'account', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ]
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'uint8' }
    ]
  },
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '', type: 'string' }
    ]
  }
] as const;

// ============================================
// Utility Types
// ============================================

export type WriteFunctionName = 'stake' | 'withdraw' | 'claimRewards' | 'approve' | 'transfer' | 'transferFrom';
export type ReadFunctionName = 'pendingRewards' | 'pools' | 'userInfo' | 'getPoolCount' | 'getAPY' | 'balanceOf' | 'allowance' | 'decimals' | 'symbol' | 'name';

export type StakingPoolWriteFunctions = Extract<typeof STAKING_POOL_ABI[number], { type: 'function'; stateMutability: 'nonpayable' }>;
export type StakingPoolReadFunctions = Extract<typeof STAKING_POOL_ABI[number], { type: 'function'; stateMutability: 'view' }>;

// ============================================
// Helper Functions
// ============================================

export function isStakingPoolReadFunction(fn: typeof STAKING_POOL_ABI[number]): fn is StakingPoolReadFunctions {
  return fn.type === 'function' && fn.stateMutability === 'view';
}

export function isStakingPoolWriteFunction(fn: typeof STAKING_POOL_ABI[number]): fn is StakingPoolWriteFunctions {
  return fn.type === 'function' && fn.stateMutability === 'nonpayable';
}

export function getFunctionByName<T extends ReadFunctionName | WriteFunctionName>(
  abi: typeof STAKING_POOL_ABI | typeof ERC20_ABI, 
  name: T
): T extends ReadFunctionName ? StakingPoolReadFunctions : T extends WriteFunctionName ? StakingPoolWriteFunctions : never {
  const fn = abi.find(item => item.type === 'function' && 'name' in item && item.name === name);
  if (!fn) {
    throw new Error(`Function ${name} not found in ABI`);
  }
  return fn as never;
}