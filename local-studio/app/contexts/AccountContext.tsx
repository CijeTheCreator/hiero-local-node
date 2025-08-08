'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { derivePublicKey } from '@/app/lib/key-utils';

export interface Account {
  accountId: string;
  privateKey: string;
  publicKey: string;
  balance: string;
  evmAddress?: string;
  isOperator?: boolean;
}

interface AccountContextType {
  activeAccount: Account | null;
  availableAccounts: Account[];
  setActiveAccount: (account: Account) => void;
  addAccount: (account: Account) => void;
  removeAccount: (accountId: string) => void;
  updateAccountBalance: (accountId: string, balance: string) => void;
}

const AccountContext = createContext<AccountContextType | undefined>(undefined);

interface AccountProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'hedera-local-node-accounts';
const ACTIVE_ACCOUNT_KEY = 'hedera-local-node-active-account';

export function AccountProvider({ children }: AccountProviderProps) {
  const [activeAccount, setActiveAccountState] = useState<Account | null>(null);
  const [availableAccounts, setAvailableAccounts] = useState<Account[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize accounts from localStorage and environment variables
  useEffect(() => {
    const initializeAccounts = async () => {
      if (isInitialized) return;

      try {
        // Load accounts from localStorage
        const storedAccounts = localStorage.getItem(STORAGE_KEY);
        const storedActiveAccountId = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
        
        const accounts: Account[] = storedAccounts ? JSON.parse(storedAccounts) : [];
        
        // Check if operator account exists
        const operatorExists = accounts.some(acc => acc.isOperator);
        
        // Add operator account from environment if not exists
        if (!operatorExists) {
          if (process.env.NEXT_PUBLIC_PRIVATE_KEY && process.env.NEXT_PUBLIC_ACCOUNT_ID) {
            // Use environment variables if they exist
            const publicKey = await derivePublicKey(process.env.NEXT_PUBLIC_PRIVATE_KEY);
            const operatorAccount: Account = {
              accountId: process.env.NEXT_PUBLIC_ACCOUNT_ID,
              privateKey: process.env.NEXT_PUBLIC_PRIVATE_KEY,
              publicKey,
              balance: '10000', // Default balance for operator
              evmAddress: process.env.NEXT_PUBLIC_ADDRESS,
              isOperator: true
            };
            accounts.unshift(operatorAccount);
          } else {
            // Create default account for local node when no env variables are set
            // Using account 0.0.2 with its well-known ED25519 private key
            const defaultPrivateKey = '302e020100300506032b65700422042091132178e72057a1d7528025956fe39b0b847f200ab59b2fdd367017f3087137';
            const publicKey = await derivePublicKey(defaultPrivateKey);
            const operatorAccount: Account = {
              accountId: '0.0.2',
              privateKey: defaultPrivateKey,
              publicKey,
              balance: '10000', // Default balance for operator
              evmAddress: '0x7e58ab0f0e43b73f15075ff36361ad108a4ead01', // Well-known EVM address for account 0.0.2
              isOperator: true
            };
            accounts.unshift(operatorAccount);
          }
        }
        
        setAvailableAccounts(accounts);
        
        // Set active account
        if (storedActiveAccountId && accounts.length > 0) {
          const activeAcc = accounts.find(acc => acc.accountId === storedActiveAccountId);
          setActiveAccountState(activeAcc || accounts[0]);
        } else if (accounts.length > 0) {
          setActiveAccountState(accounts[0]);
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize accounts:', error);
        setIsInitialized(true);
      }
    };

    initializeAccounts();
  }, [isInitialized]);

  // Persist accounts to localStorage whenever they change
  useEffect(() => {
    if (isInitialized && availableAccounts.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(availableAccounts));
    }
  }, [availableAccounts, isInitialized]);

  // Persist active account to localStorage
  useEffect(() => {
    if (isInitialized && activeAccount) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, activeAccount.accountId);
    }
  }, [activeAccount, isInitialized]);

  const setActiveAccount = useCallback((account: Account) => {
    setActiveAccountState(account);
  }, []);

  const addAccount = useCallback((account: Account) => {
    setAvailableAccounts(prev => {
      const exists = prev.find(acc => acc.accountId === account.accountId);
      if (exists) {
        return prev.map(acc => 
          acc.accountId === account.accountId ? account : acc
        );
      }
      return [...prev, account];
    });
    
    if (!activeAccount) {
      setActiveAccountState(account);
    }
  }, [activeAccount]);

  const removeAccount = useCallback((accountId: string) => {
    // Prevent removal of operator account
    const accountToRemove = availableAccounts.find(acc => acc.accountId === accountId);
    if (accountToRemove?.isOperator) {
      console.warn('Cannot remove operator account');
      return;
    }
    
    setAvailableAccounts(prev => prev.filter(acc => acc.accountId !== accountId));
    
    if (activeAccount?.accountId === accountId) {
      setActiveAccountState(() => {
        const remaining = availableAccounts.filter(acc => acc.accountId !== accountId);
        return remaining.length > 0 ? remaining[0] : null;
      });
    }
  }, [activeAccount, availableAccounts]);

  const updateAccountBalance = useCallback((accountId: string, balance: string) => {
    setAvailableAccounts(prev => 
      prev.map(acc => 
        acc.accountId === accountId ? { ...acc, balance } : acc
      )
    );
    
    setActiveAccountState(prev => 
      prev && prev.accountId === accountId ? { ...prev, balance } : prev
    );
  }, []);

  const value: AccountContextType = {
    activeAccount,
    availableAccounts,
    setActiveAccount,
    addAccount,
    removeAccount,
    updateAccountBalance,
  };

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const context = useContext(AccountContext);
  if (context === undefined) {
    throw new Error('useAccount must be used within an AccountProvider');
  }
  return context;
}