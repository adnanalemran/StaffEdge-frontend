import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timesheetService, CreateTimesheetRequest, TimesheetData, Category } from '../../services/timesheetService';

interface TimesheetEditModalProps {
  isOpen: boolean;
  timesheet: TimesheetData;
  onClose: () => void;
  onSuccess: () => void;
}

const TimesheetEditModal: React.FC<TimesheetEditModalProps> = ({ isOpen, timesheet, onClose, onSuccess }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CreateTimesheetRequest>({
    date: '',
    workingHours: 0,
    task: '',
    comment: '',
    category: Category.Present,
    checkInTime: '',
    checkOutTime: '',
    breakStartTime: '',
    breakEndTime: '',
    workLocation: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form with timesheet data
  useEffect(() => {
    if (timesheet) {
      setFormData({
        date: timesheet.date.split('T')[0], // Convert to YYYY-MM-DD format
        workingHours: timesheet.workingHours,
        task: timesheet.task,
        comment: timesheet.comment || '',
        category: timesheet.category,
        checkInTime: timesheet.checkInTime ? timesheet.checkInTime.substring(0, 5) : '',
        checkOutTime: timesheet.checkOutTime ? timesheet.checkOutTime.substring(0, 5) : '',
        breakStartTime: timesheet.breakStartTime ? timesheet.breakStartTime.substring(0, 5) : '',
        breakEndTime: timesheet.breakEndTime ? timesheet.breakEndTime.substring(0, 5) : '',
        workLocation: timesheet.workLocation || ''
      });
    }
  }, [timesheet]);

  // Fetch categories for dropdown
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => timesheetService.getCategories()
  });

  // Check weekend/holiday for selected date
  const { data: dateInfo } = useQuery({
    queryKey: ['dateInfo', formData.date],
    queryFn: () => timesheetService.checkWeekendHoliday(formData.date),
    enabled: !!formData.date
  });

  // Calculate hours when times change
  const { data: calculatedHours } = useQuery({
    queryKey: ['calculateHours', formData.date, formData.checkInTime, formData.checkOutTime, formData.breakStartTime, formData.breakEndTime],
    queryFn: () => timesheetService.calculateHours(
      formData.date,
      formData.checkInTime,
      formData.checkOutTime,
      formData.breakStartTime,
      formData.breakEndTime
    ),
    enabled: !!(formData.date && formData.checkInTime && formData.checkOutTime)
  });

  // Update working hours when calculation is done
  useEffect(() => {
    if (calculatedHours?.data?.workingHours) {
      setFormData(prev => ({
        ...prev,
        workingHours: calculatedHours.data.workingHours
      }));
    }
  }, [calculatedHours]);

  const updateMutation = useMutation({
    mutationFn: (data: CreateTimesheetRequest) => timesheetService.updateTimesheet(timesheet.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      onSuccess();
    },
    onError: (error: unknown) => {
      console.error('Failed to update timesheet:', error);
      // Handle validation errors
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { errors?: Record<string, string> } } };
        if (axiosError.response?.data?.errors) {
          setErrors(axiosError.response.data.errors);
        }
      }
    }
  });

  const handleInputChange = (field: keyof CreateTimesheetRequest, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: Record<string, string> = {};
    if (!formData.task.trim()) newErrors.task = 'Task is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (formData.workingHours <= 0) newErrors.workingHours = 'Working hours must be greater than 0';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    updateMutation.mutate(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="w-full">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Edit Timesheet Entry
                    </h3>
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Date */}
                    <div>
                      <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                        Date
                      </label>
                      <input
                        type="date"
                        id="date"
                        value={formData.date}
                        onChange={(e) => handleInputChange('date', e.target.value)}
                        className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                          errors.date ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
                      {dateInfo?.data && (
                        <div className="mt-1 flex space-x-2">
                          {dateInfo.data.isWeekend && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              Weekend
                            </span>
                          )}
                          {dateInfo.data.isHoliday && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                              Holiday: {dateInfo.data.holidayName}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Task */}
                    <div>
                      <label htmlFor="task" className="block text-sm font-medium text-gray-700">
                        Task Description
                      </label>
                      <textarea
                        id="task"
                        rows={3}
                        value={formData.task}
                        onChange={(e) => handleInputChange('task', e.target.value)}
                        placeholder="Describe what you worked on..."
                        className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                          errors.task ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.task && <p className="mt-1 text-sm text-red-600">{errors.task}</p>}
                    </div>

                    {/* Category */}
                    <div>
                      <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                        Category
                      </label>
                      <select
                        id="category"
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', parseInt(e.target.value))}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      >
                        {categoriesData?.data?.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Time inputs */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="checkInTime" className="block text-sm font-medium text-gray-700">
                          Check In
                        </label>
                        <input
                          type="time"
                          id="checkInTime"
                          value={formData.checkInTime}
                          onChange={(e) => handleInputChange('checkInTime', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="checkOutTime" className="block text-sm font-medium text-gray-700">
                          Check Out
                        </label>
                        <input
                          type="time"
                          id="checkOutTime"
                          value={formData.checkOutTime}
                          onChange={(e) => handleInputChange('checkOutTime', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    {/* Break times */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="breakStartTime" className="block text-sm font-medium text-gray-700">
                          Break Start
                        </label>
                        <input
                          type="time"
                          id="breakStartTime"
                          value={formData.breakStartTime}
                          onChange={(e) => handleInputChange('breakStartTime', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="breakEndTime" className="block text-sm font-medium text-gray-700">
                          Break End
                        </label>
                        <input
                          type="time"
                          id="breakEndTime"
                          value={formData.breakEndTime}
                          onChange={(e) => handleInputChange('breakEndTime', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    {/* Working Hours */}
                    <div>
                      <label htmlFor="workingHours" className="block text-sm font-medium text-gray-700">
                        Working Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        id="workingHours"
                        value={formData.workingHours}
                        onChange={(e) => handleInputChange('workingHours', parseFloat(e.target.value))}
                        className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                          errors.workingHours ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.workingHours && <p className="mt-1 text-sm text-red-600">{errors.workingHours}</p>}
                      {calculatedHours?.data && (
                        <p className="mt-1 text-sm text-gray-600">
                          Calculated: {calculatedHours.data.workingHours}h 
                          {calculatedHours.data.overtimeHours > 0 && (
                            <span className="text-amber-600"> (+{calculatedHours.data.overtimeHours}h OT)</span>
                          )}
                        </p>
                      )}
                    </div>

                    {/* Work Location */}
                    <div>
                      <label htmlFor="workLocation" className="block text-sm font-medium text-gray-700">
                        Work Location
                      </label>
                      <input
                        type="text"
                        id="workLocation"
                        value={formData.workLocation || ''}
                        onChange={(e) => handleInputChange('workLocation', e.target.value)}
                        placeholder="Office, Home, Client site, etc."
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>

                    {/* Comment */}
                    <div>
                      <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                        Comment (Optional)
                      </label>
                      <textarea
                        id="comment"
                        rows={2}
                        value={formData.comment}
                        onChange={(e) => handleInputChange('comment', e.target.value)}
                        placeholder="Any additional notes..."
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Timesheet'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TimesheetEditModal;
