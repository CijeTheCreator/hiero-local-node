'use client';

import { useState } from 'react';
import Navigation from '../components/Navigation';
import AccountDropdown from '../components/AccountDropdown';
import AccountFormsContainer from '../components/forms/AccountFormsContainer';
import HCSFormsContainer from '../components/forms/HCSFormsContainer';
import HTSFormsContainer from '../components/forms/HTSFormsContainer';
import ScheduledFormsContainer from '../components/forms/ScheduledFormsContainer';
import { api } from '../lib/api';
import { useAccount } from '../contexts/AccountContext';

type Tab = 'Acc & HBAR' | 'HCS' | 'HTS' | 'HSCS' | 'Scheduled' | 'Misc';

export default function Playground() {
  const [activeTab, setActiveTab] = useState<Tab>('Acc & HBAR');
  const [output, setOutput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const { activeAccount, addAccount, updateAccountBalance, availableAccounts } = useAccount();

  const tabs: Tab[] = ['Acc & HBAR', 'HCS', 'HTS', 'HSCS', 'Scheduled', 'Misc'];

  const handleExecute = async (data: unknown, actionType: string) => {
    setIsExecuting(true);
    try {
      // Add active account credentials to all requests
      const requestData = activeAccount ? {
        ...data as Record<string, unknown>,
        accountId: activeAccount.accountId,
        privateKey: activeAccount.privateKey
      } : data;
      
      let result;
      switch (actionType) {
        case 'createAccount':
          if (!activeAccount) {
            result = { success: false, error: 'No active account selected' };
            break;
          }
          result = await api.accounts.create(requestData as { initialBalance: string; accountId: string; privateKey: string });
          if (result.success && result.data) {
            // Add the new account to the available accounts
            const createData = data as { initialBalance: string };
            addAccount({
              accountId: result.data.accountId,
              privateKey: result.data.privateKey,
              publicKey: result.data.publicKey,
              balance: createData.initialBalance,
              evmAddress: result.data.evmAddress,
            });
          }
          break;
        case 'updateAccount':
          result = await api.accounts.update(requestData as { accountId: string; memo?: string; key?: string });
          break;
        case 'deleteAccount':
          result = await api.accounts.delete(requestData as { accountId: string; transferAccountId: string });
          break;
        case 'transferHBAR':
          // Add fromAccountId from active account
          const transferData = requestData as { toAccountId: string; amount: string; accountId: string; privateKey: string };
          result = await api.accounts.transfer({
            fromAccountId: transferData.accountId,
            toAccountId: transferData.toAccountId,
            amount: transferData.amount,
            privateKey: transferData.privateKey
          });
          break;
        case 'approveAllowance':
          const approveData = requestData as { spenderAccountId: string; amount: string; accountId: string; privateKey: string };
          result = await api.accounts.allowance.approve({
            ownerAccountId: approveData.accountId,
            spenderAccountId: approveData.spenderAccountId,
            amount: approveData.amount,
            privateKey: approveData.privateKey
          });
          break;
        case 'deleteAllowance':
          const deleteAllowanceData = requestData as { spenderAccountId: string; accountId: string; privateKey: string };
          result = await api.accounts.allowance.delete({
            ownerAccountId: deleteAllowanceData.accountId,
            spenderAccountId: deleteAllowanceData.spenderAccountId,
            privateKey: deleteAllowanceData.privateKey
          });
          break;
        case 'createTopic':
          result = await api.topics.create(requestData as { memo?: string; adminKey?: string });
          break;
        case 'updateTopic':
          result = await api.topics.update(requestData as { topicId: string; memo?: string });
          break;
        case 'submitMessage':
          result = await api.topics.submitMessage(requestData as { topicId: string; message: string });
          break;
        case 'deleteTopic':
          result = await api.topics.delete(requestData as { topicId: string });
          break;
        case 'createToken':
          result = await api.tokens.create(requestData as { name: string; symbol: string; decimals: number; initialSupply: string });
          break;
        case 'createNFT':
          result = await api.tokens.nft.create(requestData as { name: string; symbol: string; maxSupply: number });
          break;
        case 'mintToken':
          result = await api.tokens.mint(requestData as { tokenId: string; amount: string });
          break;
        case 'burnToken':
          result = await api.tokens.burn(requestData as { tokenId: string; amount: string });
          break;
        case 'transferToken':
          result = await api.tokens.transfer(requestData as { tokenId: string; toAccountId: string; amount: string });
          break;
        case 'associateToken':
          result = await api.tokens.associate(requestData as { tokenId: string });
          break;
        case 'createScheduled':
          result = await api.scheduled.create(requestData as { 
            scheduledTransactionBody: unknown; 
            scheduledTime?: string; 
            memo?: string;
          });
          break;
        case 'signScheduled':
          result = await api.scheduled.sign(requestData as { scheduleId: string });
          break;
        case 'deleteScheduled':
          result = await api.scheduled.delete(requestData as { scheduleId: string });
          break;
        // GRPC Operations
        case 'getAccountInfoGrpc':
          result = await api.accounts.grpc.getInfo(requestData as { accountId: string });
          break;
        case 'getAccountBalanceGrpc':
          const balanceData = requestData as { queryAccountId: string; operatorAccountId: string; operatorPrivateKey: string };
          result = await api.accounts.grpc.getBalance({
            queryAccountId: balanceData.queryAccountId,
            operatorAccountId: balanceData.operatorAccountId,
            operatorPrivateKey: balanceData.operatorPrivateKey
          });
          break;
        case 'getTokenInfoGrpc':
          result = await api.tokens.grpc.getInfo(requestData as { tokenId: string });
          break;
        case 'getTokenBalanceGrpc':
          const tokenBalanceData = requestData as { tokenId: string; accountId: string; privateKey: string };
          result = await api.tokens.grpc.getBalance({
            tokenId: tokenBalanceData.tokenId,
            accountId: tokenBalanceData.accountId
          });
          break;
        case 'getTopicInfoGrpc':
          result = await api.topics.grpc.getInfo(requestData as { topicId: string });
          break;
        case 'getScheduleInfoGrpc':
          result = await api.scheduled.grpc.getInfo(requestData as { scheduleId: string });
          break;
        // Query action types for REST API calls
        case 'getAccounts':
          result = await api.accounts.list();
          break;
        case 'getAccountById':
          const accountData = requestData as { accountId: string };
          result = await api.accounts.getById(accountData.accountId);
          break;
        case 'getTokens':
          result = await api.tokens.list();
          break;
        case 'getTokenById':
          const tokenData = requestData as { tokenId: string };
          result = await api.tokens.getById(tokenData.tokenId);
          break;
        case 'getTopicById':
          const topicData = requestData as { topicId: string };
          result = await api.topics.getById(topicData.topicId);
          break;
        case 'getTopicMessages':
          const topicMsgData = requestData as { topicId: string; limit?: number };
          const params = topicMsgData.limit ? `limit=${topicMsgData.limit}` : '';
          result = await api.topics.getMessages(topicMsgData.topicId, params);
          break;
        case 'getSchedules':
          result = await api.scheduled.list();
          break;
        case 'getScheduleById':
          const scheduleData = requestData as { scheduleId: string };
          result = await api.scheduled.getById(scheduleData.scheduleId);
          break;
        // Transaction action types that were missing from switch
        case 'dissociateToken':
          result = await api.tokens.dissociate(requestData as { tokenId: string });
          break;
        case 'freezeAccount':
          result = await api.tokens.freeze(requestData as { tokenId: string; accountId: string });
          break;
        case 'unfreezeAccount':
          result = await api.tokens.unfreeze(requestData as { tokenId: string; accountId: string });
          break;
        default:
          result = { success: false, error: 'Unknown action type' };
      }
      
      setOutput(JSON.stringify(result, null, 2));
      
      // Update balance after successful transaction (for operations that affect balance)
      if (result && result.success && activeAccount) {
        const balanceAffectingOperations = [
          'createAccount', 'transferHBAR', 'deleteAccount', 'approveAllowance', 
          'deleteAllowance', 'mintToken', 'burnToken', 'transferToken',
          'associateToken', 'dissociateToken'
        ];
        
        if (balanceAffectingOperations.includes(actionType)) {
          // Fetch updated balance for active account
          try {
            const balanceResponse = await api.accounts.grpc.getBalance({
              queryAccountId: activeAccount.accountId,
              operatorAccountId: activeAccount.accountId,
              operatorPrivateKey: activeAccount.privateKey
            });
            
            if (balanceResponse.success && balanceResponse.data) {
              updateAccountBalance(activeAccount.accountId, balanceResponse.data.hbars);
            }
          } catch (error) {
            console.error('Failed to update balance after transaction:', error);
          }
          
          // Also update recipient balance for transfer operations
          if (actionType === 'transferHBAR' && data) {
            const transferData = data as { toAccountId: string };
            const recipientAccount = availableAccounts.find(acc => acc.accountId === transferData.toAccountId);
            
            if (recipientAccount) {
              try {
                const recipientBalanceResponse = await api.accounts.grpc.getBalance({
                  queryAccountId: recipientAccount.accountId,
                  operatorAccountId: activeAccount.accountId,
                  operatorPrivateKey: activeAccount.privateKey
                });
                
                if (recipientBalanceResponse.success && recipientBalanceResponse.data) {
                  updateAccountBalance(recipientAccount.accountId, recipientBalanceResponse.data.hbars);
                }
              } catch (error) {
                console.error('Failed to update recipient balance after transfer:', error);
              }
            }
          }
        }
      }
    } catch (error) {
      setOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setOutput('Code copied to clipboard!');
    } catch (error) {
      setOutput(`Failed to copy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleDownload = (code: string, filename: string) => {
    try {
      const blob = new Blob([code], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setOutput(`Downloaded ${filename}`);
    } catch (error) {
      setOutput(`Failed to download: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleClear = () => {
    setOutput('');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Acc & HBAR':
        return (
          <AccountFormsContainer 
            onExecute={handleExecute}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onClear={handleClear}
            isExecuting={isExecuting}
          />
        );
      case 'HCS':
        return (
          <HCSFormsContainer 
            onExecute={handleExecute}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onClear={handleClear}
            isExecuting={isExecuting}
          />
        );
      case 'HTS':
        return (
          <HTSFormsContainer 
            onExecute={handleExecute}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onClear={handleClear}
            isExecuting={isExecuting}
          />
        );
      case 'HSCS':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">HSCS Forms</h3>
              <p className="text-gray-600">Coming soon</p>
            </div>
          </div>
        );
      case 'Scheduled':
        return (
          <ScheduledFormsContainer 
            onExecute={handleExecute}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onClear={handleClear}
            isExecuting={isExecuting}
          />
        );
      case 'Misc':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Miscellaneous Forms</h3>
              <p className="text-gray-600">Coming soon</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <AccountDropdown />
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          {/* Content Area */}
          <div className="h-96 overflow-hidden">
            {/* Tab Content */}
            <div className="h-full">
              {renderTabContent()}
            </div>
          </div>

          {/* Output Section */}
          <div className="border-t border-gray-200 bg-gray-50 p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">OUTPUT</h3>
              <button
                onClick={() => setOutput('')}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            </div>
            <div className="bg-white border border-gray-200 rounded p-4 h-48 overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                {output || 'No output yet. Execute an operation to see results.'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}