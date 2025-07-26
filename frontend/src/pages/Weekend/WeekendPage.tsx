
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import Checkbox from '../../components/form/input/Checkbox';

import { useState } from 'react';

export const WeekendPage = () => {
    const [selectedDays, setSelectedDays] = useState<string[]>([]);

    return (
        <div>

            <PageMeta title="Weekend Page" description="Admin Weekend Page" />
            <PageBreadcrumb pageTitle="Weekend Page" />
            <div className="space-y-6">
                <ComponentCard title="List of Working Days"  >
                    <div className="flex items-center space-x-4">
                      
                        <div className="flex items-center space-x-2">
                            <span className='block text-sm font-medium text-gray-700 dark:text-gray-400'>Select Working Days:</span>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                                <div key={day} className="flex items-center gap-3">
                                    <Checkbox
                                        checked={selectedDays.includes(day)}
                                        onChange={() => {
                                            if (selectedDays.includes(day)) {
                                                setSelectedDays(selectedDays.filter(d => d !== day));
                                            } else {
                                                setSelectedDays([...selectedDays, day]);
                                            }
                                        }}
                                        label={day}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </ComponentCard>
            </div>
       
        </div>
    );
};

 