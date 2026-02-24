import { http, createConfig } from 'wagmi';
import { mainnet, sepolia, localhost } from 'viem/chains';
import { injected, walletConnect } from 'wagmi/connectors';

// Get the chain ID from environment or use default (localhost for local development)
const getChainId = (): number => {
  const envChainId = process.env.REACT_APP_CHAIN_ID;
  if (envChainId) {
    return parseInt(envChainId, 10);
  }
  // Default to localhost for local development
  return 31337; // Hardhat's chain ID
};

// Get the project ID from environment (required for WalletConnect)
// Supports both REACT_APP_WALLETCONNECT_PROJECT_ID and REACT_APP_WEB3_MODAL_PROJECT_ID
const getProjectId = (): string => {
  return process.env.REACT_APP_WALLETCONNECT_PROJECT_ID || process.env.REACT_APP_WEB3_MODAL_PROJECT_ID || '';
};

// Get custom RPC URL from environment
const getRpcUrl = (): string | undefined => {
  return process.env.REACT_APP_RPC_URL;
};

// Configure Wagmi
export const config = createConfig({
  chains: [mainnet, sepolia, localhost],
  transports: {
    [mainnet.id]: http(getRpcUrl()),
    [sepolia.id]: http(getRpcUrl()),
    [localhost.id]: http(getRpcUrl() || 'http://localhost:8545'),
  },
  connectors: [
    injected(),
    walletConnect({
      projectId: getProjectId(),
    }),
  ],
});

// Export the current chain ID
export const CHAIN_ID = getChainId();

// Export project ID
export const PROJECT_ID = getProjectId();

// Get the appropriate chain for the current environment
export const getCurrentChain = () => {
  switch (CHAIN_ID) {
    case mainnet.id:
      return mainnet;
    case sepolia.id:
      return sepolia;
    case localhost.id:
      return localhost;
    default:
      return sepolia;
  }
};

// Get the metadata for Web3Modal
export const metadata = {
  name: 'StakeHub',
  description: 'DeFi Staking Platform',
  url: 'https://stakehub.example.com',
  icons: ['https://avatars.mywebsite.com/'],
};

// Export Web3Modal configuration
export const web3ModalConfig = {
  projectId: getProjectId(),
  chains: [mainnet, sepolia, localhost],
  connectors: [
    injected(),
    walletConnect({
      projectId: getProjectId(),
    }),
  ],
};

