'use client';

import { useState } from 'react';
import { 
  CreateTokenForm,
  CreateNFTForm,
  MintTokenForm, 
  BurnTokenForm,
  TransferTokenForm,
  AssociateTokenForm 
} from './HTSForms';

interface HTSFormsContainerProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

type HTSOperation = 
  | 'createToken' 
  | 'createNFT'
  | 'mintToken' 
  | 'burnToken'
  | 'transferToken'
  | 'associateToken'
  | 'dissociateToken'
  | 'freezeAccount'
  | 'unfreezeAccount'
  | 'getTokens'
  | 'getTokenById'
  | 'getTokenInfoGrpc'
  | 'getTokenBalanceGrpc';

const operations = [
  { id: 'createToken', name: 'Create Token', type: 'transaction' },
  { id: 'createNFT', name: 'Create NFT', type: 'transaction' },
  { id: 'mintToken', name: 'Mint Token', type: 'transaction' },
  { id: 'burnToken', name: 'Burn Token', type: 'transaction' },
  { id: 'transferToken', name: 'Transfer Token', type: 'transaction' },
  { id: 'associateToken', name: 'Associate Token', type: 'transaction' },
  { id: 'dissociateToken', name: 'Dissociate Token', type: 'transaction' },
  { id: 'freezeAccount', name: 'Freeze Account', type: 'transaction' },
  { id: 'unfreezeAccount', name: 'Unfreeze Account', type: 'transaction' },
  { id: 'getTokens', name: 'Get Tokens', type: 'query' },
  { id: 'getTokenById', name: 'Get Token by ID', type: 'query' },
  { id: 'getTokenInfoGrpc', name: 'Get Token Info', type: 'grpc' },
  { id: 'getTokenBalanceGrpc', name: 'Get Token Balance', type: 'grpc' },
];

export default function HTSFormsContainer({ onExecute, onCopy, onDownload, onClear }: HTSFormsContainerProps) {
  const [selectedOperation, setSelectedOperation] = useState<HTSOperation>('createToken');

  const renderForm = () => {
    const formProps = { onExecute, onCopy, onDownload, onClear };
    
    switch (selectedOperation) {
      case 'createToken':
        return <CreateTokenForm {...formProps} />;
      case 'createNFT':
        return <CreateNFTForm {...formProps} />;
      case 'mintToken':
        return <MintTokenForm {...formProps} />;
      case 'burnToken':
        return <BurnTokenForm {...formProps} />;
      case 'transferToken':
        return <TransferTokenForm {...formProps} />;
      case 'associateToken':
        return <AssociateTokenForm {...formProps} />;
      case 'dissociateToken':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Dissociate Token</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID
              </label>
              <input
                type="text"
                id="dissociateTokenId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Dissociate token code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Dissociate token code', 'dissociate-token.js')}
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
                  const tokenId = (document.getElementById('dissociateTokenId') as HTMLInputElement)?.value;
                  if (tokenId) {
                    onExecute({ tokenIds: [tokenId] }, 'dissociateToken');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'freezeAccount':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Freeze Account</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID
              </label>
              <input
                type="text"
                id="freezeTokenId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID to Freeze
              </label>
              <input
                type="text"
                id="freezeAccountId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.654321"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Freeze Private Key
              </label>
              <input
                type="text"
                id="freezePrivateKey"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="302e020100300506032b657004220420..."
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Freeze account code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Freeze account code', 'freeze-account.js')}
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
                  const tokenId = (document.getElementById('freezeTokenId') as HTMLInputElement)?.value;
                  const accountIdToFreeze = (document.getElementById('freezeAccountId') as HTMLInputElement)?.value;
                  const freezePrivateKey = (document.getElementById('freezePrivateKey') as HTMLInputElement)?.value;
                  if (tokenId && accountIdToFreeze && freezePrivateKey) {
                    onExecute({ tokenId, accountIdToFreeze, freezePrivateKey }, 'freezeAccount');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'unfreezeAccount':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Unfreeze Account</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID
              </label>
              <input
                type="text"
                id="unfreezeTokenId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID to Unfreeze
              </label>
              <input
                type="text"
                id="unfreezeAccountId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.654321"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Freeze Private Key
              </label>
              <input
                type="text"
                id="unfreezePrivateKey"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="302e020100300506032b657004220420..."
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Unfreeze account code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Unfreeze account code', 'unfreeze-account.js')}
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
                  const tokenId = (document.getElementById('unfreezeTokenId') as HTMLInputElement)?.value;
                  const accountIdToUnfreeze = (document.getElementById('unfreezeAccountId') as HTMLInputElement)?.value;
                  const freezePrivateKey = (document.getElementById('unfreezePrivateKey') as HTMLInputElement)?.value;
                  if (tokenId && accountIdToUnfreeze && freezePrivateKey) {
                    onExecute({ tokenId, accountIdToUnfreeze, freezePrivateKey }, 'unfreezeAccount');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getTokens':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Tokens</h3>
            <p className="text-sm text-gray-600">
              Retrieve a list of all tokens from the Mirror Node API.
            </p>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get tokens code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get tokens code', 'get-tokens.js')}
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
                onClick={() => onExecute({}, 'getTokens')}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getTokenById':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Token by ID</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID
              </label>
              <input
                type="text"
                id="getTokenByIdInput"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get token by ID code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get token by ID code', 'get-token-by-id.js')}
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
                  const tokenId = (document.getElementById('getTokenByIdInput') as HTMLInputElement)?.value;
                  if (tokenId) {
                    onExecute({ tokenId }, 'getTokenById');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getTokenInfoGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Token Info (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID to Query
              </label>
              <input
                type="text"
                id="queryTokenId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const tokenId = (document.getElementById('queryTokenId') as HTMLInputElement)?.value;
                  if (tokenId) {
                    onExecute({ tokenId: tokenId }, 'getTokenInfoGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get token info (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get token info (GRPC) code', 'get-token-info-grpc.js')}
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
      case 'getTokenBalanceGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Token Balance (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID
              </label>
              <input
                type="text"
                id="accountIdForBalance"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token ID
              </label>
              <input
                type="text"
                id="tokenIdForBalance"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.789012"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const accountId = (document.getElementById('accountIdForBalance') as HTMLInputElement)?.value;
                  const tokenId = (document.getElementById('tokenIdForBalance') as HTMLInputElement)?.value;
                  if (accountId && tokenId) {
                    onExecute({ accountId: accountId, tokenId: tokenId }, 'getTokenBalanceGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get token balance (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get token balance (GRPC) code', 'get-token-balance-grpc.js')}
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
              onClick={() => setSelectedOperation(operation.id as HTSOperation)}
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
              onClick={() => setSelectedOperation(operation.id as HTSOperation)}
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
              onClick={() => setSelectedOperation(operation.id as HTSOperation)}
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