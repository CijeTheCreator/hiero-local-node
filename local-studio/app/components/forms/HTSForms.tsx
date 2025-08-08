'use client';

import { useState } from 'react';
import { api } from '../../lib/api';

interface FormProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

export function CreateTokenForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [decimals, setDecimals] = useState('18');
  const [initialSupply, setInitialSupply] = useState('1000');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ 
      tokenName: name, 
      tokenSymbol: symbol, 
      decimals: parseInt(decimals), 
      initialSupply 
    }, 'createToken');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-token', 
      parameters: { tokenName: name, tokenSymbol: symbol, decimals: parseInt(decimals), initialSupply } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-token', 
      parameters: { tokenName: name, tokenSymbol: symbol, decimals: parseInt(decimals), initialSupply } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'create-token.js');
    }
  };

  const handleClear = () => {
    setName('');
    setSymbol('');
    setDecimals('18');
    setInitialSupply('1000');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Create Token</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="My Token"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token Symbol
        </label>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="MTK"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Decimals
        </label>
        <input
          type="number"
          value={decimals}
          onChange={(e) => setDecimals(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          min="0"
          max="18"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Initial Supply
        </label>
        <input
          type="text"
          value={initialSupply}
          onChange={(e) => setInitialSupply(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="1000"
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

export function CreateNFTForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [maxSupply, setMaxSupply] = useState('100');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ 
      nftName: name, 
      nftSymbol: symbol, 
      maxSupply: parseInt(maxSupply) 
    }, 'createNFT');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-nft', 
      parameters: { nftName: name, nftSymbol: symbol, maxSupply: parseInt(maxSupply) } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-nft', 
      parameters: { nftName: name, nftSymbol: symbol, maxSupply: parseInt(maxSupply) } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'create-nft.js');
    }
  };

  const handleClear = () => {
    setName('');
    setSymbol('');
    setMaxSupply('100');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Create NFT Collection</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          NFT Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="My NFT Collection"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          NFT Symbol
        </label>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="MNFT"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Max Supply
        </label>
        <input
          type="number"
          value={maxSupply}
          onChange={(e) => setMaxSupply(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          min="1"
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

export function MintTokenForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [tokenId, setTokenId] = useState('');
  const [amount, setAmount] = useState('');
  const [supplyPrivateKey, setSupplyPrivateKey] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ tokenId, amount, supplyPrivateKey }, 'mintToken');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'mint-token', 
      parameters: { tokenId, amount, supplyPrivateKey } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'mint-token', 
      parameters: { tokenId, amount, supplyPrivateKey } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'mint-token.js');
    }
  };

  const handleClear = () => {
    setTokenId('');
    setAmount('');
    setSupplyPrivateKey('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Mint Token</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token ID
        </label>
        <input
          type="text"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Supply Private Key
        </label>
        <input
          type="text"
          value={supplyPrivateKey}
          onChange={(e) => setSupplyPrivateKey(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="302e020100300506032b657004220420..."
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

export function BurnTokenForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [tokenId, setTokenId] = useState('');
  const [amount, setAmount] = useState('');
  const [supplyPrivateKey, setSupplyPrivateKey] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ tokenId, amount, supplyPrivateKey }, 'burnToken');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'burn-token', 
      parameters: { tokenId, amount, supplyPrivateKey } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'burn-token', 
      parameters: { tokenId, amount, supplyPrivateKey } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'burn-token.js');
    }
  };

  const handleClear = () => {
    setTokenId('');
    setAmount('');
    setSupplyPrivateKey('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Burn Token</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token ID
        </label>
        <input
          type="text"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount
        </label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="50"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Supply Private Key
        </label>
        <input
          type="text"
          value={supplyPrivateKey}
          onChange={(e) => setSupplyPrivateKey(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="302e020100300506032b657004220420..."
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

export function TransferTokenForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [tokenId, setTokenId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ tokenId, toAccountId, amount }, 'transferToken');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'transfer-tokens', 
      parameters: { tokenId, toAccountId, amount } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'transfer-tokens', 
      parameters: { tokenId, toAccountId, amount } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'transfer-token.js');
    }
  };

  const handleClear = () => {
    setTokenId('');
    setToAccountId('');
    setAmount('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Transfer Token</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token ID
        </label>
        <input
          type="text"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          To Account ID
        </label>
        <input
          type="text"
          value={toAccountId}
          onChange={(e) => setToAccountId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.654321"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount
        </label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="25"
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

export function AssociateTokenForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [tokenId, setTokenId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ tokenIds: [tokenId] }, 'associateToken');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'associate-tokens', 
      parameters: { tokenIds: [tokenId] } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'associate-tokens', 
      parameters: { tokenIds: [tokenId] } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'associate-token.js');
    }
  };

  const handleClear = () => {
    setTokenId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Associate Token</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Token ID
        </label>
        <input
          type="text"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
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