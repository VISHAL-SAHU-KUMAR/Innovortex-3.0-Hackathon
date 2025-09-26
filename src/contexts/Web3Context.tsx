import React, { createContext, useContext, useEffect, useState } from 'react';
import { ethers } from 'ethers';
import OnChainSocialABI from '../contracts/OnChainSocial.json';

// Replace with your deployed contract address
const CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890';

interface Web3ContextType {
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  contract: ethers.Contract | null;
  account: string | null;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnected: boolean;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const isConnected = !!account;

  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      setProvider(browserProvider);

      // Check if already connected
      window.ethereum.request({ method: 'eth_accounts' }).then((accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setupContract(browserProvider);
        }
      });

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setupContract(browserProvider);
        } else {
          disconnect();
        }
      });

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  const setupContract = async (browserProvider: ethers.BrowserProvider) => {
    try {
      const signerInstance = await browserProvider.getSigner();
      setSigner(signerInstance);
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, OnChainSocialABI.abi, signerInstance);
      setContract(contractInstance);
    } catch (error) {
      console.error('Error setting up contract:', error);
    }
  };

  const connect = async () => {
    if (!provider) {
      alert('Please install MetaMask!');
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      setAccount(accounts[0]);
      await setupContract(provider);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setAccount(null);
    setSigner(null);
    setContract(null);
  };

  return (
    <Web3Context.Provider value={{
      provider,
      signer,
      contract,
      account,
      isConnecting,
      connect,
      disconnect,
      isConnected
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}

// Extend window object for TypeScript
declare global {
  interface Window {
    ethereum: any;
  }
}