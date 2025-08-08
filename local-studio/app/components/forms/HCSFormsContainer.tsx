'use client';

import { useState } from 'react';
import { 
  CreateTopicForm, 
  UpdateTopicForm, 
  SubmitMessageForm, 
  DeleteTopicForm 
} from './HCSForms';

interface HCSFormsContainerProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

type HCSOperation = 
  | 'createTopic' 
  | 'updateTopic' 
  | 'submitMessage' 
  | 'deleteTopic'
  | 'getTopicById'
  | 'getTopicMessages'
  | 'getTopicInfoGrpc';

const operations = [
  { id: 'createTopic', name: 'Create Topic', type: 'transaction' },
  { id: 'updateTopic', name: 'Update Topic', type: 'transaction' },
  { id: 'submitMessage', name: 'Submit Message', type: 'transaction' },
  { id: 'deleteTopic', name: 'Delete Topic', type: 'transaction' },
  { id: 'getTopicById', name: 'Get Topic by ID', type: 'query' },
  { id: 'getTopicMessages', name: 'Get Topic Messages', type: 'query' },
  { id: 'getTopicInfoGrpc', name: 'Get Topic Info', type: 'grpc' },
];

export default function HCSFormsContainer({ onExecute, onCopy, onDownload, onClear }: HCSFormsContainerProps) {
  const [selectedOperation, setSelectedOperation] = useState<HCSOperation>('createTopic');

  const renderForm = () => {
    const formProps = { onExecute, onCopy, onDownload, onClear };
    
    switch (selectedOperation) {
      case 'createTopic':
        return <CreateTopicForm {...formProps} />;
      case 'updateTopic':
        return <UpdateTopicForm {...formProps} />;
      case 'submitMessage':
        return <SubmitMessageForm {...formProps} />;
      case 'deleteTopic':
        return <DeleteTopicForm {...formProps} />;
      case 'getTopicById':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Topic by ID</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Topic ID
              </label>
              <input
                type="text"
                id="getTopicByIdInput"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get topic by ID code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get topic by ID code', 'get-topic-by-id.js')}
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
                  const topicId = (document.getElementById('getTopicByIdInput') as HTMLInputElement)?.value;
                  if (topicId) {
                    onExecute({ topicId }, 'getTopicById');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getTopicMessages':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Topic Messages</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Topic ID
              </label>
              <input
                type="text"
                id="getTopicMessagesTopicId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Limit (Optional)
              </label>
              <input
                type="number"
                id="getTopicMessagesLimit"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="25"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get topic messages code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get topic messages code', 'get-topic-messages.js')}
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
                  const topicId = (document.getElementById('getTopicMessagesTopicId') as HTMLInputElement)?.value;
                  const limit = (document.getElementById('getTopicMessagesLimit') as HTMLInputElement)?.value;
                  if (topicId) {
                    onExecute({ 
                      topicId, 
                      limit: limit ? parseInt(limit) : undefined 
                    }, 'getTopicMessages');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getTopicInfoGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Topic Info (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Topic ID to Query
              </label>
              <input
                type="text"
                id="queryTopicId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const topicId = (document.getElementById('queryTopicId') as HTMLInputElement)?.value;
                  if (topicId) {
                    onExecute({ topicId: topicId }, 'getTopicInfoGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get topic info (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get topic info (GRPC) code', 'get-topic-info-grpc.js')}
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
              onClick={() => setSelectedOperation(operation.id as HCSOperation)}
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
              onClick={() => setSelectedOperation(operation.id as HCSOperation)}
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
              onClick={() => setSelectedOperation(operation.id as HCSOperation)}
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