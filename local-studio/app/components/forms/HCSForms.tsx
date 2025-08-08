'use client';

import { useState } from 'react';
import { api } from '../../lib/api';

interface FormProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

export function CreateTopicForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [memo, setMemo] = useState('');
  const [adminKey, setAdminKey] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ 
      memo: memo || undefined, 
      adminKey: adminKey || undefined 
    }, 'createTopic');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-topic', 
      parameters: { memo: memo || undefined, adminKey: adminKey || undefined } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'create-topic', 
      parameters: { memo: memo || undefined, adminKey: adminKey || undefined } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'create-topic.js');
    }
  };

  const handleClear = () => {
    setMemo('');
    setAdminKey('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Create Topic</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Memo (Optional)
        </label>
        <input
          type="text"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Topic description"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Admin Key (Optional)
        </label>
        <input
          type="text"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Admin public key"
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

export function UpdateTopicForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [topicId, setTopicId] = useState('');
  const [memo, setMemo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ topicId, memo: memo || undefined }, 'updateTopic');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'update-topic', 
      parameters: { topicId, memo: memo || undefined } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'update-topic', 
      parameters: { topicId, memo: memo || undefined } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'update-topic.js');
    }
  };

  const handleClear = () => {
    setTopicId('');
    setMemo('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Update Topic</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Topic ID
        </label>
        <input
          type="text"
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          New Memo (Optional)
        </label>
        <input
          type="text"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Updated topic description"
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

export function SubmitMessageForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [topicId, setTopicId] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ topicId, message }, 'submitMessage');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'submit-message', 
      parameters: { topicId, message } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'submit-message', 
      parameters: { topicId, message } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'submit-message.js');
    }
  };

  const handleClear = () => {
    setTopicId('');
    setMessage('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Submit Message</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Topic ID
        </label>
        <input
          type="text"
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="0.0.123456"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Enter your message"
          rows={3}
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

export function DeleteTopicForm({ onExecute, onCopy, onDownload, onClear }: FormProps) {
  const [topicId, setTopicId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecute({ topicId }, 'deleteTopic');
  };

  const handleCopy = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-topic', 
      parameters: { topicId } 
    });
    if (response.success && response.data) {
      onCopy(response.data.generatedCode);
    }
  };

  const handleDownload = async () => {
    const response = await api.generate.code({ 
      actionType: 'delete-topic', 
      parameters: { topicId } 
    });
    if (response.success && response.data) {
      onDownload(response.data.generatedCode, 'delete-topic.js');
    }
  };

  const handleClear = () => {
    setTopicId('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Delete Topic</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Topic ID
        </label>
        <input
          type="text"
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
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