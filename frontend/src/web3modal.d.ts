import { Config } from 'wagmi';
import type { Chain } from 'viem';

declare module '@web3modal/wagmi/react' {
  export interface WagmiAppKitOptions {
    wagmiConfig: Config;
    projectId: string;
    chains?: Chain[];
    enableAnalytics?: boolean;
    enableOnramp?: boolean;
    defaultChain?: Chain;
    chainImages?: Record<number, string>;
    tokens?: Record<string, { address: string; decimals?: number; symbol?: string }>;
    termsOfServiceUrl?: string;
    privacyPolicyUrl?: string;
    featuredWalletIds?: string[];
    excludedWalletIds?: string[];
  }

  export function createWeb3Modal(options: WagmiAppKitOptions): unknown;

  export function useWeb3Modal(): {
    open: (open?: boolean) => void;
    close: () => void;
  };

  export function useWeb3ModalState(): {
    open: boolean;
  };

  export function useWeb3ModalTheme(): {
    themeMode: 'light' | 'dark' | 'system';
    themeVariables: Record<string, string>;
  };

  export function useWalletInfo(): {
    address: string | undefined;
    chainId: number | undefined;
    isConnected: boolean;
  };
}
