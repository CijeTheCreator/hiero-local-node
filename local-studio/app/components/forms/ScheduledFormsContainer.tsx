'use client';

import { useState } from 'react';
import { 
  CreateScheduledForm, 
  SignScheduledForm, 
  DeleteScheduledForm 
} from './ScheduledForms';

interface ScheduledFormsContainerProps {
  onExecute: (data: unknown, actionType: string) => Promise<void>;
  onCopy: (code: string) => void;
  onDownload: (code: string, filename: string) => void;
  onClear: () => void;
}

type ScheduledOperation = 
  | 'createScheduled' 
  | 'signScheduled' 
  | 'deleteScheduled'
  | 'getSchedules'
  | 'getScheduleById'
  | 'getScheduleInfoGrpc';

const operations = [
  { id: 'createScheduled', name: 'Create Scheduled', type: 'transaction' },
  { id: 'signScheduled', name: 'Sign Scheduled', type: 'transaction' },
  { id: 'deleteScheduled', name: 'Delete Scheduled', type: 'transaction' },
  { id: 'getSchedules', name: 'Get Schedules', type: 'query' },
  { id: 'getScheduleById', name: 'Get Schedule by ID', type: 'query' },
  { id: 'getScheduleInfoGrpc', name: 'Get Schedule Info', type: 'grpc' },
];

export default function ScheduledFormsContainer({ onExecute, onCopy, onDownload, onClear }: ScheduledFormsContainerProps) {
  const [selectedOperation, setSelectedOperation] = useState<ScheduledOperation>('createScheduled');

  const renderForm = () => {
    const formProps = { onExecute, onCopy, onDownload, onClear };
    
    switch (selectedOperation) {
      case 'createScheduled':
        return <CreateScheduledForm {...formProps} />;
      case 'signScheduled':
        return <SignScheduledForm {...formProps} />;
      case 'deleteScheduled':
        return <DeleteScheduledForm {...formProps} />;
      case 'getSchedules':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Scheduled Transactions</h3>
            <p className="text-sm text-gray-600">
              Retrieve a list of all scheduled transactions from the Mirror Node API.
            </p>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get scheduled transactions code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get scheduled transactions code', 'get-schedules.js')}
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
                onClick={() => onExecute({}, 'getSchedules')}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getScheduleById':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Schedule by ID</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Schedule ID
              </label>
              <input
                type="text"
                id="getScheduleByIdInput"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => onCopy('// Get schedule by ID code will be generated')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onDownload('// Get schedule by ID code', 'get-schedule-by-id.js')}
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
                  const scheduleId = (document.getElementById('getScheduleByIdInput') as HTMLInputElement)?.value;
                  if (scheduleId) {
                    onExecute({ scheduleId }, 'getScheduleById');
                  }
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Execute
              </button>
            </div>
          </div>
        );
      case 'getScheduleInfoGrpc':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Get Schedule Info (GRPC)</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Schedule ID to Query
              </label>
              <input
                type="text"
                id="queryScheduleId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.0.123456"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  const scheduleId = (document.getElementById('queryScheduleId') as HTMLInputElement)?.value;
                  if (scheduleId) {
                    onExecute({ scheduleId: scheduleId }, 'getScheduleInfoGrpc');
                  }
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Execute
              </button>
              <button
                type="button"
                onClick={() => onCopy('// Get schedule info (GRPC) code will be generated')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => onDownload('// Get schedule info (GRPC) code', 'get-schedule-info-grpc.js')}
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
              onClick={() => setSelectedOperation(operation.id as ScheduledOperation)}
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
              onClick={() => setSelectedOperation(operation.id as ScheduledOperation)}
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
              onClick={() => setSelectedOperation(operation.id as ScheduledOperation)}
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