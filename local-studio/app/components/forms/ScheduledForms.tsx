'use client';

import { useState } from 'react';
import { api } from '../../lib/api';

interface FormProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

export function CreateScheduledForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [transactionType, setTransactionType] = useState('transferHBAR');
  const [scheduledTime, setScheduledTime] = useState('');
  const [memo, setMemo] = useState('');
  
  // Transfer HBAR fields
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let scheduledTransactionBody;
    switch (transactionType) {
      case 'transferHBAR':
        scheduledTransactionBody = {
          type: 'transferHBAR',
          toAccountId,
          amount
        };
        break;
      default:
        scheduledTransactionBody = {};
    }

    await onExecute({ 
      scheduledTransactionBody,
      scheduledTime: scheduledTime || undefined,
      memo: memo || undefined
    }, 'createScheduled');
  };

  const handleCopy = async () => {
    let scheduledTransactionBody;
    switch (transactionType) {
      case 'transferHBAR':
        scheduledTransactionBody = {
          type: 'transferHBAR',
          toAccountId,
          amount
        };
        break;
      default:
        scheduledTransactionBody = {};
    }

    const response = await api.generate.code({ 
      actionType: 'create-scheduled', 
      parameters: { 
        scheduledTransactionBody,
        scheduledTime: scheduledTime || undefined,
        memo: memo || undefined
      } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    let scheduledTransactionBody;
    switch (transactionType) {
      case 'transferHBAR':
        scheduledTransactionBody = {
          type: 'transferHBAR',
          toAccountId,
          amount
        };
        break;
      default:
        scheduledTransactionBody = {};
    }

    const response = await api.generate.code({ 
      actionType: 'create-scheduled', 
      parameters: { 
        scheduledTransactionBody,
        scheduledTime: scheduledTime || undefined,
        memo: memo || undefined
      } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'create-scheduled.js');
    }
  };

  const handleClear = () => {
    setTransactionType('transferHBAR');
    setScheduledTime('');
    setMemo('');
    setToAccountId('');
    setAmount('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Create Scheduled Transaction</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Transaction Type
        </label>
        <select
          value={transactionType}
          onChange={(e) => setTransactionType(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="transferHBAR">Transfer HBAR</option>
          <option value="createAccount">Create Account</option>
          <option value="createToken">Create Token</option>
        </select>
      </div>

      {transactionType === 'transferHBAR' && (
        <>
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
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Scheduled Time (Optional)
        </label>
        <input
          type="datetime-local"
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
          placeholder="Schedule description"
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

export function SignScheduledForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [scheduleId, setScheduleId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ scheduleId }, 'signScheduled');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'sign-scheduled', 
      parameters: { scheduleId } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'sign-scheduled', 
      parameters: { scheduleId } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'sign-scheduled.js');
    }
  };

  const handleClear = () => {
    setScheduleId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Sign Scheduled Transaction</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Schedule ID
        </label>
        <input
          type="text"
          value={scheduleId}
          onChange={(e) => setScheduleId(e.target.value)}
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

export function DeleteScheduledForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [scheduleId, setScheduleId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ scheduleId }, 'deleteScheduled');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-scheduled', 
      parameters: { scheduleId } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-scheduled', 
      parameters: { scheduleId } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'delete-scheduled.js');
    }
  };

  const handleClear = () => {
    setScheduleId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Delete Scheduled Transaction</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Schedule ID
        </label>
        <input
          type="text"
          value={scheduleId}
          onChange={(e) => setScheduleId(e.target.value)}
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