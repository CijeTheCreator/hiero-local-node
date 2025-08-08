'use client';

import { useState } from 'react';
import { 
  CreateAccountForm, 
  UpdateAccountForm, 
  DeleteAccountForm, 
  TransferHBARForm, 
  ApproveAllowanceForm, 
  DeleteAllowanceForm 
} from './AccountForms';

interface AccountFormsContainerProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
  isExecuting?: boolean;
}

type AccountOperation = 
  | 'createAccount' 
  | 'updateAccount' 
  | 'deleteAccount' 
  | 'transferHBAR' 
  | 'approveAllowance' 
  | 'deleteAllowance'
  | 'getAccounts'
  | 'getAccountById'
  | 'getAccountInfoGrpc'
  | 'getAccountBalanceGrpc';

const operations = [
  { id: 'createAccount', name: 'Create Account', type: 'transaction' },
  { id: 'updateAccount', name: 'Update Account', type: 'transaction' },
  { id: 'deleteAccount', name: 'Delete Account', type: 'transaction' },
  { id: 'transferHBAR', name: 'Transfer HBAR', type: 'transaction' },
  { id: 'approveAllowance', name: 'Approve Allowance', type: 'transaction' },
  { id: 'deleteAllowance', name: 'Delete Allowance', type: 'transaction' },
  { id: 'getAccounts', name: 'Get Accounts', type: 'query' },
  { id: 'getAccountById', name: 'Get Account by ID', type: 'query' },
  { id: 'getAccountInfoGrpc', name: 'Get Account Info', type: 'grpc' },
  { id: 'getAccountBalanceGrpc', name: 'Get Account Balance', type: 'grpc' },
];

export default function AccountFormsContainer({ onExecute, onCopy, onDownload, onClear }: AccountFormsContainerProps) {
  const [selectedOperation, setSelectedOperation] = useState<AccountOperation>('createAccount');

  const renderForm = () => {
    const formProps = { onExecute, onCopy, onDownload, onClear };
    
    switch (selectedOperation) {
      case 'createAccount':
        return <CreateAccountForm {...formProps} />;
      case 'updateAccount':
        return <UpdateAccountForm {...formProps} />;
      case 'deleteAccount':
        return <DeleteAccountForm {...formProps} />;
      case 'transferHBAR':
        return <TransferHBARForm {...formProps} />;
      case 'approveAllowance':
        return <ApproveAllowanceForm {...formProps} />;
      case 'deleteAllowance':
        return <DeleteAllowanceForm {...formProps} />;
      case 'getAccounts':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Accounts</h3>
            <p className="text-sm text-gray-600">
              Retrieve a list of all accounts from the Mirror Node API.
            </p>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get accounts code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get accounts code', 'get-accounts.js')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Clear
                </button>
              </div>
              <button
                type="button"
                onClick={() => onExecute({}, 'getAccounts')}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getAccountById':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Account by ID</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID
              </label>
              <input
                type="text"
                id="getAccountByIdInput"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get account by ID code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get account by ID code', 'get-account-by-id.js')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Clear
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const accountId = (document.getElementById('getAccountByIdInput') as HTMLInputElement)?.value;
                  if (accountId) {
                    onExecute({ accountId }, 'getAccountById');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getAccountInfoGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Account Info (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID to Query
              </label>
              <input
                type="text"
                id="queryAccountId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const accountId = (document.getElementById('queryAccountId') as HTMLInputElement)?.value;
                  if (accountId) {
                    onExecute({ accountId: accountId }, 'getAccountInfoGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get account info (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get account info (GRPC) code', 'get-account-info-grpc.js')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Download
              </button>
              <button
                type="button"
                onClick={onClear}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        );
      case 'getAccountBalanceGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Account Balance (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID to Query
              </label>
              <input
                type="text"
                id="queryAccountIdBalance"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const accountId = (document.getElementById('queryAccountIdBalance') as HTMLInputElement)?.value;
                  if (accountId) {
                    onExecute({ queryAccountId: accountId, operatorAccountId: accountId, operatorPrivateKey: 'dummy' }, 'getAccountBalanceGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get account balance (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get account balance (GRPC) code', 'get-account-balance-grpc.js')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Download
              </button>
              <button
                type="button"
                onClick={onClear}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full">
      {/* Operations Sidebar */}
      <div className="w-1/3 border-r border-gray-200 bg-gray-50 p-4 overflow-y-auto">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Transactions</h3>
        <div className="space-y-1">
          {operations.filter(op => op.type === 'transaction').map(operation => (
            <button
              key={operation.id}
              onClick={() => setSelectedOperation(operation.id as AccountOperation)}
              className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                selectedOperation === operation.id
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'text-gray-700 hover:bg-white hover:shadow-sm'
              }`}
            >
              {operation.name}
            </button>
          ))}
        </div>
        
        <h3 className="text-sm font-medium text-gray-900 mb-3 mt-6">Queries</h3>
        <div className="space-y-1">
          {operations.filter(op => op.type === 'query').map(operation => (
            <button
              key={operation.id}
              onClick={() => setSelectedOperation(operation.id as AccountOperation)}
              className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                selectedOperation === operation.id
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'text-gray-700 hover:bg-white hover:shadow-sm'
              }`}
            >
              {operation.name}
            </button>
          ))}
        </div>
        
        <h3 className="text-sm font-medium text-gray-900 mb-3 mt-6">GRPC</h3>
        <div className="space-y-1">
          {operations.filter(op => op.type === 'grpc').map(operation => (
            <button
              key={operation.id}
              onClick={() => setSelectedOperation(operation.id as AccountOperation)}
              className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                selectedOperation === operation.id
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'text-gray-700 hover:bg-white hover:shadow-sm'
              }`}
            >
              {operation.name}
            </button>
          ))}
        </div>
      </div>

      {/* Form Area */}
      <div className="flex-1 p-6 overflow-y-auto">
        {renderForm()}
      </div>
    </div>
  );
}