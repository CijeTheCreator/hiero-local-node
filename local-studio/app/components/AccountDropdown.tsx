'use client';

import { useState, useRef, useEffect } from 'react';
import { useAccount } from '../contexts/AccountContext';

export default function AccountDropdown() {
  const { activeAccount, availableAccounts, setActiveAccount } = useAccount();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (!activeAccount) {
    return (
      <div className="w-64 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <div className="text-sm text-gray-500">No account selected</div>
      </div>
    );
  }

  return (
    <div className="relative w-64" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900">{activeAccount.accountId}</span>
              {activeAccount.isOperator && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Operator</span>
              )}
            </div>
            <div className="text-sm text-gray-500">ECDSA</div>
            <div className="text-sm text-purple-600 font-medium">
              Balance: {activeAccount.balance}
            </div>
          </div>
          <div className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </button>

      {isOpen && availableAccounts.length > 1 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          {availableAccounts
            .filter(account => account.accountId !== activeAccount.accountId)
            .map(account => (
            <button
              key={account.accountId}
              onClick={() => {
                setActiveAccount(account);
                setIsOpen(false);
              }}
              className="w-full p-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{account.accountId}</span>
                {account.isOperator && (
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Operator</span>
                )}
              </div>
              <div className="text-sm text-gray-500">ECDSA</div>
              <div className="text-sm text-purple-600">
                Balance: {account.balance}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}