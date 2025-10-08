import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { timesheetService, CreateTimesheetRequest, Category } from '../../services/timesheetService';
import { useTimesheetNotifications } from '../../context/NotificationContext';
import '../../styles/timepicker.css';
import DatePicker from '../../components/form/date-picker';
import { TimeIcon } from '../../icons';
import Input from '../../components/form/input/InputField';
import Label from '../../components/form/Label';
import TextArea from '../../components/form/input/TextArea';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';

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
  // Function to calculate hours
  const calculateHours = () => {
    if (!formData.checkInTime || !formData.checkOutTime) return null;

    const getMinutes = (timeStr: string) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const checkIn = getMinutes(formData.checkInTime);
    const checkOut = getMinutes(formData.checkOutTime);
    let breakTime = 0;

    if (formData.breakStartTime && formData.breakEndTime) {
      const breakStart = getMinutes(formData.breakStartTime);
      const breakEnd = getMinutes(formData.breakEndTime);
      breakTime = breakEnd - breakStart;
    }

    let totalMinutes = checkOut - checkIn - breakTime;
    if (totalMinutes < 0) totalMinutes += 24 * 60; // Handle overnight shifts

    const workingHours = Math.round((totalMinutes / 60) * 100) / 100;
    const overtimeHours = Math.max(0, workingHours - 8);

    return {
      workingHours,
      overtimeHours
    };
  };

  // Calculate hours whenever time inputs change
  useEffect(() => {
    const hours = calculateHours();
    if (hours) {
      handleInputChange('workingHours', hours.workingHours);
    }
  }, [formData.checkInTime, formData.checkOutTime, formData.breakStartTime, formData.breakEndTime]);

 

  const createMutation = useMutation({
    mutationFn: (data: CreateTimesheetRequest) => timesheetService.createTimesheet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      notifyTimesheetCreated(formData.date);
      navigate('/timesheet/my-reports');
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
      <PageMeta
        title="EmPowerForm Elements Dashboard | TailAdmin - EmPowerAdmin Dashboard Template"
        description="This is EmPowerForm Elements  Dashboard page for TailAdmin - EmPowerTailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Add Timesheet Entry" />

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Date */}
              <div className="sm:col-span-2">

                <DatePicker
                  id="date-picker"
                  label="Date *"
                  placeholder="Select a date"
                  value={new Date(formData.date)}
                  onChange={(date: Date | null) => {
                    if (date) {
                      handleInputChange('date', date.toISOString().split('T')[0]);
                    }
                  }}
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
                <Label htmlFor="task">Task Description *</Label>
                <TextArea
                  rows={3}
                  value={formData.task}
                  onChange={(value) => handleInputChange('task', value)}
                  placeholder="Any additional notes or comments..."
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
                <Label htmlFor="tm">Check In Time</Label>

                <div className="relative">
                  <Input
                    type="time"
                    id="tm"
                    name="tm"
                    value={formData.checkInTime}
                    onChange={(e) => handleInputChange('checkInTime', e.target.value)}
                  />
                  <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                    <TimeIcon className="size-6" />
                  </span>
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
                <Label htmlFor="checkOutTime">Check Out Time</Label>
                <div className="relative">
                  <Input
                    type="time"
                    id="checkOutTime"
                    name="checkOutTime"
                    value={formData.checkOutTime}
                    onChange={(e) => handleInputChange('checkOutTime', e.target.value)}
                  />
                  <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                    <TimeIcon className="size-6" />
                  </span>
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
                <Label htmlFor="breakStartTime">Break Start Time   <span className="text-gray-400 text-xs ml-1">(Optional)</span></Label>

                <div className="relative">
                  <Input
                    type="time"
                    id="breakStartTime"
                    name="breakStartTime"
                    value={formData.breakStartTime}
                    onChange={(e) => handleInputChange('breakStartTime', e.target.value)}
                  />
                  <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                    <TimeIcon className="size-6" />
                  </span>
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
                <Label htmlFor="breakEndTime">Break End Time   <span className="text-gray-400 text-xs ml-1">(Optional)</span></Label>
                <div className="relative">
                  <Input
                    type="time"
                    id="breakEndTime"
                    name="breakEndTime"
                    value={formData.breakEndTime}
                    onChange={(e) => handleInputChange('breakEndTime', e.target.value)}
                  />
                  <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                    <TimeIcon className="size-6" />
                  </span>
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
                <Label htmlFor="workingHours">Working Hours *</Label>
                <Input
                  type="number"
                  min="0"
                  max="24"
                  id="workingHours"
                  disabled
                  value={formData.workingHours}
                  onChange={(e) => handleInputChange('workingHours', parseFloat(e.target.value))}
                />
                {errors.workingHours && <p className="mt-1 text-sm text-red-600">{errors.workingHours}</p>}
                 
              </div>


              <div className="sm:col-span-2">
                <Label htmlFor="comment">Additional Comments   <span className="text-gray-400 text-xs ml-1">(Optional)</span></Label>
                <TextArea
                  id="comment"
                  rows={3}
                  value={formData.comment}
                  onChange={(value) => handleInputChange('comment', value)}
                  placeholder="Any additional notes or comments..."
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
     
  );
};



export default TimesheetCreate;
