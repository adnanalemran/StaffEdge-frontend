import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import PageMeta from '../../../components/common/PageMeta';
import Button from '../../../components/ui/button/Button';
import { PlusIcon } from '../../../icons';
import HolidayForm from './HolidayForm';
import HolidayTable from './HolidayTable';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { useAuthUtils } from '../../../hooks/useAuthUtils';
import { useRouteProtection } from '../../../hooks/useRouteProtection';
import { ROUTES } from '../../../routes';
import { USER_ROLES } from '../../../constants/roles';
import http from '../../../utils/http';

export interface Holiday {
  id: number;
  name: string;
  date: string;
  type: 'public' | 'company' | 'religious' | 'national';
  description?: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HolidayFormData {
  name: string;
  date: string;
  type: 'public' | 'company' | 'religious' | 'national';
  description: string;
  isRecurring: boolean;
}

interface HolidayError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function HolidayManagement() {
  // Route protection with auto-logout for unauthorized access
  const { isAuthorized } = useRouteProtection(ROUTES.HOLIDAY_MANAGEMENT, {
    requiredRoles: [USER_ROLES.ADMIN, USER_ROLES.USER],
    autoLogout: true,
    showToast: true,
  });

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [holidayToDelete, setHolidayToDelete] = useState<Holiday | null>(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  const { isAdmin, isManager } = useAuthUtils();

  // Check if user has permission to manage holidays
  const canManageHolidays = isAdmin() || isManager();

  const fetchHolidays = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await http.get(`holidays?year=${currentYear}`);
      setHolidays(response.data.data || []);
    } catch (error) {
      console.error('Error fetching holidays:', error);
      toast.error('Failed to fetch holidays');
    } finally {
      setIsLoading(false);
    }
  }, [currentYear]);

  useEffect(() => {
    fetchHolidays();
  }, [fetchHolidays]);

  const handleCreateHoliday = () => {
    setEditingHoliday(null);
    setShowForm(true);
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setShowForm(true);
  };

  const handleDeleteHoliday = (holiday: Holiday) => {
    setHolidayToDelete(holiday);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!holidayToDelete) return;

    try {
      await http.delete(`holidays/${holidayToDelete.id}`);
      setHolidays(holidays.filter(h => h.id !== holidayToDelete.id));
      toast.success('Holiday deleted successfully');
    } catch (error) {
      console.error('Error deleting holiday:', error);
      toast.error('Failed to delete holiday');
    } finally {
      setShowDeleteDialog(false);
      setHolidayToDelete(null);
    }
  };

  const handleFormSubmit = async (formData: HolidayFormData) => {
    try {
      if (editingHoliday) {
        // Update existing holiday
        const response = await http.put(`holidays/${editingHoliday.id}`, formData);
        const updatedHoliday = response.data.data;
        setHolidays(holidays.map(h => h.id === editingHoliday.id ? updatedHoliday : h));
        toast.success('Holiday updated successfully');
      } else {
        // Create new holiday
        const response = await http.post('holidays', formData);
        const newHoliday = response.data.data;
        setHolidays([...holidays, newHoliday]);
        toast.success('Holiday created successfully');
      }
      setShowForm(false);
      setEditingHoliday(null);
    } catch (error) {
      const holidayError = error as HolidayError;
      console.error('Error saving holiday:', holidayError);
      const errorMessage = holidayError?.response?.data?.message || 'Failed to save holiday';
      toast.error(errorMessage);
    }
  };

  const handleYearChange = (year: number) => {
    setCurrentYear(year);
  };

  const getUpcomingHolidays = () => {
    const today = new Date();
    return holidays
      .filter(holiday => new Date(holiday.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  };

  // Return null if not authorized (route protection will handle redirect)
  if (!isAuthorized) {
    return null;
  }

  return (
    <>
      <PageMeta
        title="Holiday Management - Timesheet"
        description="Manage company holidays and off days"
      />
      
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Holiday Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage company holidays and off days for {currentYear}
            </p>
          </div>
          
          {canManageHolidays && (
            <Button
              onClick={handleCreateHoliday}
              className="flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              Add Holiday
            </Button>
          )}
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Year:
          </label>
          <select
            value={currentYear}
            onChange={(e) => handleYearChange(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {Array.from({ length: 5 }, (_, i) => {
              const year = new Date().getFullYear() - 2 + i;
              return (
                <option key={year} value={year}>
                  {year}
                </option>
              );
            })}
          </select>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Total Holidays
            </h3>
            <p className="text-3xl font-bold text-brand-600">{holidays.length}</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Upcoming Holidays
            </h3>
            <p className="text-3xl font-bold text-green-600">{getUpcomingHolidays().length}</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Recurring Holidays
            </h3>
            <p className="text-3xl font-bold text-purple-600">
              {holidays.filter(h => h.isRecurring).length}
            </p>
          </div>
        </div>

        {/* Upcoming Holidays */}
        {getUpcomingHolidays().length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Upcoming Holidays
            </h3>
            <div className="space-y-3">
              {getUpcomingHolidays().map((holiday) => (
                <div key={holiday.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {holiday.name}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(holiday.date).toLocaleDateString()} • {holiday.type}
                    </p>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {Math.ceil((new Date(holiday.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Holiday Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <HolidayTable
            holidays={holidays}
            isLoading={isLoading}
            onEdit={canManageHolidays ? handleEditHoliday : undefined}
            onDelete={canManageHolidays ? handleDeleteHoliday : undefined}
          />
        </div>

        {/* Holiday Form Modal */}
        {showForm && (
          <HolidayForm
            holiday={editingHoliday}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingHoliday(null);
            }}
          />
        )}

        {/* Delete Confirmation Dialog */}
        {showDeleteDialog && holidayToDelete && (
          <ConfirmDialog
            title="Delete Holiday"
            message={`Are you sure you want to delete "${holidayToDelete.name}"? This action cannot be undone.`}
            confirmText="Delete"
            cancelText="Cancel"
            onConfirm={confirmDelete}
            onCancel={() => {
              setShowDeleteDialog(false);
              setHolidayToDelete(null);
            }}
            isDestructive
          />
        )}
      </div>
    </>
  );
}
