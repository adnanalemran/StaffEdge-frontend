import { useState } from 'react';
import { workingDayService } from '../services/workingDayService';

export const TestWorkingDayAPI = () => {
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const testInitialize = async () => {
        setLoading(true);
        setResult('');
        try {
            const response = await workingDayService.initializeWorkingDays();
            setResult(`Success: ${JSON.stringify(response, null, 2)}`);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error, null, 2);
            setResult(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    const testGetWorkingDays = async () => {
        setLoading(true);
        setResult('');
        try {
            const response = await workingDayService.getWorkingDays();
            setResult(`Success: ${JSON.stringify(response, null, 2)}`);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error, null, 2);
            setResult(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    const checkToken = () => {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        setResult(`Token: ${token}\nUser: ${user}`);
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Working Day API Test</h2>
            
            <div className="space-y-4">
                <button 
                    onClick={checkToken}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                    Check Token & User
                </button>
                
                <button 
                    onClick={testInitialize} 
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Loading...' : 'Test Initialize Working Days'}
                </button>
                
                <button 
                    onClick={testGetWorkingDays} 
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                    {loading ? 'Loading...' : 'Test Get Working Days'}
                </button>
            </div>

            {result && (
                <div className="mt-6 p-4 bg-gray-100 rounded">
                    <h3 className="font-bold mb-2">Result:</h3>
                    <pre className="whitespace-pre-wrap text-sm">{result}</pre>
                </div>
            )}
        </div>
    );
};
