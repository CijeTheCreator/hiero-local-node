'use client';

import { useState } from 'react';
import { api } from '../../lib/api';

interface FormProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

export function CreateAccountForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [initialBalance, setInitialBalance] = useState('100');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ initialBalance }, 'createAccount');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-account', 
      parameters: { initialBalance } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-account', 
      parameters: { initialBalance } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'create-account.js');
    }
  };

  const handleClear = () => {
    setInitialBalance('100');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Create Account</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Initial Balance (HBAR)
        </label>
        <input
          type="text"
          value={initialBalance}
          onChange={(e) => setInitialBalance(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="100"
          required
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}

export function UpdateAccountForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [accountId, setAccountId] = useState('');
  const [memo, setMemo] = useState('');
  const [key, setKey] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ accountId, memo: memo || undefined, key: key || undefined }, 'updateAccount');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'update-account', 
      parameters: { accountId, memo: memo || undefined, key: key || undefined } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'update-account', 
      parameters: { accountId, memo: memo || undefined, key: key || undefined } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'update-account.js');
    }
  };

  const handleClear = () => {
    setAccountId('');
    setMemo('');
    setKey('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Update Account</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Account ID
        </label>
        <input
          type="text"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Memo (Optional)
        </label>
        <input
          type="text"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Account memo"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          New Key (Optional)
        </label>
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="New public key"
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}

export function DeleteAccountForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [accountId, setAccountId] = useState('');
  const [transferAccountId, setTransferAccountId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ accountId, transferAccountId }, 'deleteAccount');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-account', 
      parameters: { accountId, transferAccountId } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-account', 
      parameters: { accountId, transferAccountId } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'delete-account.js');
    }
  };

  const handleClear = () => {
    setAccountId('');
    setTransferAccountId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Delete Account</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Account ID to Delete
        </label>
        <input
          type="text"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Transfer Remaining Balance To
        </label>
        <input
          type="text"
          value={transferAccountId}
          onChange={(e) => setTransferAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.654321"
          required
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}

export function TransferHBARForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ toAccountId, amount }, 'transferHBAR');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'transfer-hbar', 
      parameters: { toAccountId, amount } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'transfer-hbar', 
      parameters: { toAccountId, amount } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'transfer-hbar.js');
    }
  };

  const handleClear = () => {
    setToAccountId('');
    setAmount('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Transfer HBAR</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          To Account ID
        </label>
        <input
          type="text"
          value={toAccountId}
          onChange={(e) => setToAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount (HBAR)
        </label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="10"
          required
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}

export function ApproveAllowanceForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [spenderAccountId, setSpenderAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ spenderAccountId, amount }, 'approveAllowance');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'approve-allowance', 
      parameters: { spenderAccountId, amount } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'approve-allowance', 
      parameters: { spenderAccountId, amount } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'approve-allowance.js');
    }
  };

  const handleClear = () => {
    setSpenderAccountId('');
    setAmount('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Approve Allowance</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Spender Account ID
        </label>
        <input
          type="text"
          value={spenderAccountId}
          onChange={(e) => setSpenderAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount (HBAR)
        </label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="100"
          required
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}

export function DeleteAllowanceForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [spenderAccountId, setSpenderAccountId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ spenderAccountId }, 'deleteAllowance');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-allowance', 
      parameters: { spenderAccountId } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-allowance', 
      parameters: { spenderAccountId } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'delete-allowance.js');
    }
  };

  const handleClear = () => {
    setSpenderAccountId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Delete Allowance</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Spender Account ID
        </label>
        <input
          type="text"
          value={spenderAccountId}
          onChange={(e) => setSpenderAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div className="flex justify-between items-center pt-4">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Download
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Execute
        </button>
      </div>
    </form>
  );
}