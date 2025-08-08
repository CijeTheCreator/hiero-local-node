'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAccount } from '../contexts/AccountContext';
import Navigation from '../components/Navigation';
import AccountDropdown from '../components/AccountDropdown';
import { api } from '../lib/api';

export default function Dashboard() {
  const { activeAccount } = useAccount();
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [currentBalance, setCurrentBalance] = useState<string>('0');

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const fetchBalance = useCallback(async () => {
    if (!activeAccount) return;
    
    try {
      // Use the GRPC balance query to get real-time balance
      const response = await api.accounts.grpc.getBalance({
        queryAccountId: activeAccount.accountId,
        operatorAccountId: activeAccount.accountId,
        operatorPrivateKey: activeAccount.privateKey
      });
      
      if (response.success && response.data) {
        const balance = response.data.hbars;
        setCurrentBalance(balance);
      }
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  }, [activeAccount]);


  // Fetch balance when component mounts or active account changes
  useEffect(() => {
    if (activeAccount) {
      fetchBalance();
    }
  }, [activeAccount, fetchBalance]);

  // Refresh balance when window gains focus
  useEffect(() => {
    const handleFocus = () => {
      if (activeAccount) {
        fetchBalance();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeAccount, fetchBalance]);

  // The accounts are now loaded from localStorage and environment variables in AccountContext
  // No need to load from API on dashboard mount

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <AccountDropdown />
        </div>

        {activeAccount ? (
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-lg font-semibold text-gray-900">ACCOUNT ECDSA</h2>
                {activeAccount.isOperator && (
                  <span className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded">Operator Account</span>
                )}
              </div>
              <div className="text-2xl font-mono text-purple-600 mb-2">
                Balance: {currentBalance}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account ID
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={activeAccount.accountId}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm"
                  />
                  <button
                    onClick={() => copyToClipboard(activeAccount.accountId)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Copy to clipboard"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600" title="More info">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </div>

              {activeAccount.evmAddress && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    EVM Address
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={activeAccount.evmAddress}
                      readOnly
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(activeAccount.evmAddress!)}
                      className="p-2 text-gray-400 hover:text-gray-600"
                      title="Copy to clipboard"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600" title="More info">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  HEX Encoded Private Key
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={activeAccount.privateKey}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm"
                  />
                  <button
                    onClick={() => copyToClipboard(activeAccount.privateKey)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Copy to clipboard"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600" title="More info">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowMoreDetails(!showMoreDetails)}
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                {showMoreDetails ? '▼' : '▶'} More Details
              </button>

              {showMoreDetails && (
                <div className="pl-4 border-l-2 border-purple-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Public Key (HEX)
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={activeAccount.publicKey}
                        readOnly
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm"
                      />
                      <button
                        onClick={() => copyToClipboard(activeAccount.publicKey)}
                        className="p-2 text-gray-400 hover:text-gray-600"
                        title="Copy to clipboard"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="text-gray-500 mb-4">No account available</div>
            <p className="text-sm text-gray-400">
              Create an account in the Playground to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
}