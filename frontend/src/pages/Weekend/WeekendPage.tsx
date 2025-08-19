
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import Checkbox from '../../components/form/input/Checkbox';
import { workingDayService } from '../../services/workingDayService';

import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';

export const WeekendPage = () => {
    const { getRole } = useAuth() || {};
    const [selectedDays, setSelectedDays] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const role = getRole();
    // Load working days on component mount
    useEffect(() => {
        loadWorkingDays();
    }, []);

    const loadWorkingDays = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await workingDayService.getWorkingDays();
            if (response.statusCode === 200) {
                setSelectedDays(response.data.selectedWorkingDays || []);
            } else {
                // If no working days found, initialize with default
                await workingDayService.initializeWorkingDays();
                setSelectedDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']); // Default working days
            }
        } catch (err) {
            console.error('Error loading working days:', err);
            setError('Failed to load working days configuration.');
            // Set default working days on error
            setSelectedDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
        } finally {
            setLoading(false);
        }
    };

    const handleDayToggle = (day: string) => {
        if (selectedDays.includes(day)) {
            setSelectedDays(selectedDays.filter(d => d !== day));
        } else {
            setSelectedDays([...selectedDays, day]);
        }
    };

    const saveWorkingDays = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);
        try {
            const response = await workingDayService.updateWorkingDays(selectedDays);
            if (response.statusCode === 200) {
                setSuccess('Working days updated successfully!');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError(response.message || 'Failed to update working days.');
            }
        } catch (err) {
            console.error('Error saving working days:', err);
            setError('Failed to save working days configuration.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PageMeta title="Weekend Page" description="Admin Weekend Page" />
            <PageBreadcrumb pageTitle="Weekend Page" />

            <div className="space-y-6">
                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                        {success}
                    </div>
                )}

                <ComponentCard title="List of Working Days">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="text-gray-500">Loading working days...</div>
                        </div>
                    ) : (

                        <div className="space-y-4">
                        {role == 0 ? (
                            <>
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-2">
                                        <span className='block text-sm font-medium text-gray-700 dark:text-gray-400'>
                                            Select Working Days:
                                        </span>
                                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                                            <div key={day} className="flex items-center gap-3">
                                                <Checkbox
                                                    checked={selectedDays.includes(day)}
                                                    onChange={() => handleDayToggle(day)}
                                                    label={day}
                                                    disabled={saving}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="flex justify-end mt-6">
                                    <button
                                        onClick={saveWorkingDays}
                                        disabled={saving || loading}
                                        className={`px-6 py-2 rounded-md font-medium transition-colors ${saving || loading
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                                            }`}
                                    >
                                        {saving ? 'Saving...' : 'Save Working Days'}
                                    </button>
                                </div>
                            </>
                        ) : null}


                            {/* Selected Days Preview */}
                            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Current Working Days:
                                </h4>
                                <div className="text-2xl text-gray-600 dark:text-gray-400">
                                    {selectedDays.length > 0
                                        ? selectedDays.join(', ')
                                        : 'No working days selected'
                                    }
                                </div>
                            </div>
                        </div>
                    )}
                </ComponentCard>
            </div>
        </div>
    );
};

