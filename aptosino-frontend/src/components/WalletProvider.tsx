import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk';

interface WalletContextState {
  isConnected: boolean;
  account: any | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextState | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

// Initialize Aptos SDK config once
const aptosConfig = new AptosConfig({ network: Network.TESTNET });
const aptos = new Aptos(aptosConfig);

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState<any | null>(null);

  // Connect wallet, fallback to Petra if no wallet found
  const connect = async () => {
    if (window.aptos) {
      try {
        const walletAccount = await window.aptos.connect();
        setAccount(walletAccount);
        setIsConnected(true);
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    } else {
      window.open('https://petra.app/', '_blank');
    }
  };

  // Disconnect wallet and reset state
  const disconnect = () => {
    if (window.aptos?.disconnect) {
      window.aptos.disconnect();
    }
    setAccount(null);
    setIsConnected(false);
  };

  // On mount, attempt silent reconnect if user has trusted the site
  useEffect(() => {
    const checkConnection = async () => {
      if (window.aptos) {
        try {
          const walletAccount = await window.aptos.connect({ onlyIfTrusted: true });
          if (walletAccount) {
            setAccount(walletAccount);
            setIsConnected(true);
          }
        } catch (error) {
          // Expected if no trusted connection
          console.log('No trusted wallet connection found');
        }
      }
    };
    checkConnection();
  }, []);

  return (
    <WalletContext.Provider value={{ isConnected, account, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
};

// Extend window interface to include aptos wallet
declare global {
  interface Window {
    aptos?: {
      connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<any>;
      disconnect?: () => void;
    };
  }
}
