import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import TimePicker from 'react-time-picker';
import { timesheetService, CreateTimesheetRequest, Category } from '../../services/timesheetService';
import { useTimesheetNotifications } from '../../context/NotificationContext';
import '../../styles/timepicker.css';

const TimesheetCreate: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notifyTimesheetCreated } = useTimesheetNotifications();
  const [formData, setFormData] = useState<CreateTimesheetRequest>({
    date: new Date().toISOString().split('T')[0],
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

  const createMutation = useMutation({
    mutationFn: (data: CreateTimesheetRequest) => timesheetService.createTimesheet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      notifyTimesheetCreated(formData.date);
      navigate('/timesheet');
    },
    onError: (error: unknown) => {
      console.error('Failed to create timesheet:', error);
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

    createMutation.mutate(formData);
  };

  const handleCancel = () => {
    navigate('/timesheet');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <button
              onClick={handleCancel}
              className="mr-4 text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add New Timesheet Entry</h1>
              <p className="mt-1 text-sm text-gray-500">
                Create a new timesheet entry for your work hours and tasks
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Date */}
              <div className="sm:col-span-2">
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
                  <div className="mt-2 flex space-x-2">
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
              <div className="sm:col-span-2">
                <label htmlFor="task" className="block text-sm font-medium text-gray-700">
                  Task Description *
                </label>
                <textarea
                  id="task"
                  rows={4}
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

              {/* Time inputs */}
              <div>
                <label htmlFor="checkInTime" className="block text-sm font-medium text-gray-700">
                  Check In Time
                </label>
                <div className="mt-1">
                  <TimePicker
                    onChange={(value) => handleInputChange('checkInTime', value || '')}
                    value={formData.checkInTime}
                    format="HH:mm"
                    clearIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    }
                    clockIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                    className="react-time-picker"
                    disableClock={false}
                    locale="en-US"
                  />
                </div>
                <div className="time-quick-actions">
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkInTime', '09:00')}
                    className="time-quick-button"
                  >
                    9:00 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkInTime', '08:30')}
                    className="time-quick-button"
                  >
                    8:30 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkInTime', '08:00')}
                    className="time-quick-button"
                  >
                    8:00 AM
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="checkOutTime" className="block text-sm font-medium text-gray-700">
                  Check Out Time
                </label>
                <div className="mt-1">
                  <TimePicker
                    onChange={(value) => handleInputChange('checkOutTime', value || '')}
                    value={formData.checkOutTime}
                    format="HH:mm"
                    clearIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    }
                    clockIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                    className="react-time-picker"
                    disableClock={false}
                    locale="en-US"
                  />
                </div>
                <div className="time-quick-actions">
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkOutTime', '17:00')}
                    className="time-quick-button"
                  >
                    5:00 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkOutTime', '17:30')}
                    className="time-quick-button"
                  >
                    5:30 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('checkOutTime', '18:00')}
                    className="time-quick-button"
                  >
                    6:00 PM
                  </button>
                </div>
              </div>

              {/* Break times */}
              <div>
                <label htmlFor="breakStartTime" className="block text-sm font-medium text-gray-700">
                  Break Start Time
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                </label>
                <div className="mt-1">
                  <TimePicker
                    onChange={(value) => handleInputChange('breakStartTime', value || '')}
                    value={formData.breakStartTime}
                    format="HH:mm"
                    clearIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    }
                    clockIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                    className="react-time-picker"
                    disableClock={false}
                    locale="en-US"
                  />
                </div>
                <div className="time-quick-actions">
                  <button
                    type="button"
                    onClick={() => handleInputChange('breakStartTime', '12:00')}
                    className="time-quick-button"
                  >
                    12:00 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('breakStartTime', '13:00')}
                    className="time-quick-button"
                  >
                    1:00 PM
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="breakEndTime" className="block text-sm font-medium text-gray-700">
                  Break End Time
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                </label>
                <div className="mt-1">
                  <TimePicker
                    onChange={(value) => handleInputChange('breakEndTime', value || '')}
                    value={formData.breakEndTime}
                    format="HH:mm"
                    clearIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    }
                    clockIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                    className="react-time-picker"
                    disableClock={false}
                    locale="en-US"
                  />
                </div>
                <div className="time-quick-actions">
                  <button
                    type="button"
                    onClick={() => handleInputChange('breakEndTime', '13:00')}
                    className="time-quick-button"
                  >
                    1:00 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('breakEndTime', '14:00')}
                    className="time-quick-button"
                  >
                    2:00 PM
                  </button>
                </div>
              </div>

              {/* Working Hours */}
              <div className="sm:col-span-2">
                <label htmlFor="workingHours" className="block text-sm font-medium text-gray-700">
                  Working Hours *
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

              {/* Comment */}
              <div className="sm:col-span-2">
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                  Additional Comments
                </label>
                <textarea
                  id="comment"
                  rows={3}
                  value={formData.comment}
                  onChange={(e) => handleInputChange('comment', e.target.value)}
                  placeholder="Any additional notes or comments..."
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Timesheet'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TimesheetCreate;
