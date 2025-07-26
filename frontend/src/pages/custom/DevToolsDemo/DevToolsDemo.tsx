import { useTimeSheets, useUsers } from '../../../hooks/useTimeSheet';

export default function DevToolsDemo() {
  const { 
    data: timeSheetsData = [], 
    isLoading: timeSheetsLoading, 
    error: timeSheetsError,
    refetch: refetchTimeSheets
  } = useTimeSheets();
  
  const { 
    data: usersData = [], 
    isLoading: usersLoading, 
    error: usersError,
    refetch: refetchUsers
  } = useUsers();

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6 dark:bg-gray-800">
        <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
          TanStack Query DevTools Demo
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          This page demonstrates TanStack Query in action. Look for the React Query DevTools floating button 
          in the bottom-left corner of your screen (it looks like a React Query logo). Click it to open the DevTools panel.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Time Sheets Query Info */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">
              Time Sheets Query
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Status:</span>
                <span className={`font-medium ${
                  timeSheetsLoading ? 'text-yellow-600' : 
                  timeSheetsError ? 'text-red-600' : 'text-green-600'
                }`}>
                  {timeSheetsLoading ? 'Loading' : timeSheetsError ? 'Error' : 'Success'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Data Count:</span>
                <span className="font-medium text-gray-800 dark:text-white">
                  {timeSheetsData.length} items
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Query Key:</span>
                <span className="font-mono text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
                  ['timeSheets']
                </span>
              </div>
            </div>
            <button
              onClick={() => refetchTimeSheets()}
              className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
              disabled={timeSheetsLoading}
            >
              {timeSheetsLoading ? 'Refetching...' : 'Refetch Data'}
            </button>
          </div>

          {/* Users Query Info */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">
              Users Query
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Status:</span>
                <span className={`font-medium ${
                  usersLoading ? 'text-yellow-600' : 
                  usersError ? 'text-red-600' : 'text-green-600'
                }`}>
                  {usersLoading ? 'Loading' : usersError ? 'Error' : 'Success'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Data Count:</span>
                <span className="font-medium text-gray-800 dark:text-white">
                  {usersData.length} items
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Query Key:</span>
                <span className="font-mono text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
                  ['users']
                </span>
              </div>
            </div>
            <button
              onClick={() => refetchUsers()}
              className="mt-3 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
              disabled={usersLoading}
            >
              {usersLoading ? 'Refetching...' : 'Refetch Data'}
            </button>
          </div>
        </div>

        {/* DevTools Instructions */}
        <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-2 text-blue-800 dark:text-blue-300">
            🛠 How to Use TanStack Query DevTools
          </h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700 dark:text-blue-300">
            <li>Look for the floating React Query logo button in the bottom-left corner</li>
            <li>Click the button to open/close the DevTools panel</li>
            <li>In the DevTools, you can see all active queries</li>
            <li>Click on a query to see detailed information (cache, status, etc.)</li>
            <li>Use the "Refetch" buttons above to trigger query updates</li>
            <li>Watch how the DevTools update in real-time</li>
          </ol>
        </div>

        {/* Sample Data Display */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">
              Sample Time Sheets Data
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700 rounded p-3 max-h-60 overflow-y-auto">
              <pre className="text-xs text-gray-700 dark:text-gray-300">
                {timeSheetsLoading ? 'Loading...' : 
                 timeSheetsError ? 'Error loading data' :
                 JSON.stringify(timeSheetsData.slice(0, 2), null, 2)}
              </pre>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">
              Sample Users Data
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700 rounded p-3 max-h-60 overflow-y-auto">
              <pre className="text-xs text-gray-700 dark:text-gray-300">
                {usersLoading ? 'Loading...' : 
                 usersError ? 'Error loading data' :
                 JSON.stringify(usersData.slice(0, 2), null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
