
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import Checkbox from '../../components/form/input/Checkbox';
import { workingDayService } from '../../services/workingDayService';
import toast from 'react-hot-toast';

import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { confirmToast } from '../../components/common/ConfirmToast';
import Button from '../../components/ui/button/Button';

export const WeekendPage = () => {
    const { getRole } = useAuth() || {};
    const [selectedDays, setSelectedDays] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const role = getRole();
    // Load working days on component mount
    useEffect(() => {
        loadWorkingDays();
    }, []);

    const loadWorkingDays = async () => {
        setLoading(true);

        try {
            const response = await workingDayService.getWorkingDays();
            if (response.statusCode === 200) {
                setSelectedDays(response.data.selectedWorkingDays || []);
            } else {
               
                await workingDayService.initializeWorkingDays();
                
            }
        } catch (err) {
            console.error('Error loading working days:', err);
            toast.success('Failed to load working days configuration.');
            // Set default working days on error
            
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

    const saveWorkingDays = () => {
        confirmToast({
            message: "Are you sure you want to update the working days?",
            onConfirm: async () => {
                setSaving(true);
                try {
                    const response = await workingDayService.updateWorkingDays(selectedDays);
                    if (response.statusCode === 200) {
                        toast.success("Working days updated successfully!");
                    } else {
                        toast.error("Failed to update working days.");
                    }
                } catch (err) {
                    console.error("Error saving working days:", err);
                    toast.error("Failed to save working days configuration.");
                } finally {
                    setSaving(false);
                }
            },
        });
    };

    return (
        <div>
            <PageMeta title="Weekend Page" description="Admin Weekend Page" />
            <PageBreadcrumb pageTitle="Weekend Page" />

            <div className="space-y-6">

                <ComponentCard title={`Working Days Configuration (${selectedDays.length} Active Days)`}>  {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="text-gray-500">Loading working days...</div>
                        </div>
                    ) : (

                        <div className="space-y-4">
                            {role == 1 ? (
                                <>
                                   <div className="flex flex-col space-y-4">
                                    <span className='text-sm font-medium text-gray-700 dark:text-gray-400'>
                                        Select Working Days:
                                    </span>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
                                        {[
                                            { short: 'Sun', full: 'Sunday', col: 'red' },
                                            { short: 'Mon', full: 'Monday', col: 'blue' },
                                            { short: 'Tue', full: 'Tuesday', col: 'blue' },
                                            { short: 'Wed', full: 'Wednesday', col: 'blue' },
                                            { short: 'Thu', full: 'Thursday', col: 'blue' },
                                            { short: 'Fri', full: 'Friday', col: 'blue' },
                                            { short: 'Sat', full: 'Saturday', col: 'red' }
                                        ].map(({ short, full, col }) => (
                                            <div 
                                                key={short} 
                                                className={`p-3 rounded-lg border ${
                                                    selectedDays.includes(short) 
                                                        ? `border-${col}-500 bg-${col}-50 dark:bg-${col}-900/20` 
                                                        : 'border-gray-200 dark:border-gray-700'
                                                }`}
                                            >
                                                <Checkbox
                                                    checked={selectedDays.includes(short)}
                                                    onChange={() => handleDayToggle(short)}
                                                    label={full}
                                                    disabled={saving}
                                                    className="w-full"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                    {/* Save Button */}
                                    <div className="flex justify-end mt-6">
                                        <Button
                                            onClick={saveWorkingDays}
                                            disabled={saving || loading}
                                            variant="primary"
                                        >
                                            {saving ? 'Saving...' : 'Save Working Days'}
                                        </Button>
                                    </div>
                                </>
                            ) : null}


                           
                        </div>
                    )}
                </ComponentCard>
            </div>
        </div>
    );
};

