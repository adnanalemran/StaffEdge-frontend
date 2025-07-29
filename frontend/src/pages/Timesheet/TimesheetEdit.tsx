import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { timesheetService, CreateTimesheetRequest, Category } from '../../services/timesheetService';

const TimesheetEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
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

  // Fetch timesheet data
  const { data: timesheetData, isLoading: isLoadingTimesheet } = useQuery({
    queryKey: ['timesheet', id],
    queryFn: () => timesheetService.getTimesheetById(parseInt(id!)),
    enabled: !!id
  });

  // Initialize form with timesheet data
  useEffect(() => {
    if (timesheetData?.data) {
      const timesheet = timesheetData.data;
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
  }, [timesheetData]);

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
    mutationFn: (data: CreateTimesheetRequest) => timesheetService.updateTimesheet(parseInt(id!), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      navigate('/timesheet');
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

  const handleCancel = () => {
    navigate('/timesheet');
  };

  if (isLoadingTimesheet) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!timesheetData?.data) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-8">
            <p className="text-red-600">Timesheet not found.</p>
            <button
              onClick={handleCancel}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200"
            >
              Back to Timesheets
            </button>
          </div>
        </div>
      </div>
    );
  }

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
              <h1 className="text-2xl font-bold text-gray-900">Edit Timesheet Entry</h1>
              <p className="mt-1 text-sm text-gray-500">
                Update your timesheet entry for {new Date(timesheetData.data.date).toLocaleDateString()}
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
                  Check Out Time
                </label>
                <input
                  type="time"
                  id="checkOutTime"
                  value={formData.checkOutTime}
                  onChange={(e) => handleInputChange('checkOutTime', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>

              {/* Break times */}
              <div>
                <label htmlFor="breakStartTime" className="block text-sm font-medium text-gray-700">
                  Break Start Time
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
                  Break End Time
                </label>
                <input
                  type="time"
                  id="breakEndTime"
                  value={formData.breakEndTime}
                  onChange={(e) => handleInputChange('breakEndTime', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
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
                disabled={updateMutation.isPending}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Timesheet'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TimesheetEdit;
