import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { timesheetService, TimesheetData } from '../../services/timesheetService';
import TimesheetCreateModal from '../../components/timesheet/TimesheetCreateModal';
import TimesheetEditModal from '../../components/timesheet/TimesheetEditModal';
import TimesheetFilters from '../../components/timesheet/TimesheetFilters';
import TimesheetTable from '../../components/timesheet/TimesheetTable';
import TimesheetSummaryCards from '../../components/timesheet/TimesheetSummaryCards';
import useAuth from '../../hooks/useAuth';

const TimesheetDashboard: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  const isAdmin = userRole === 1;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTimesheet, setSelectedTimesheet] = useState<TimesheetData | null>(null);
  const [filterType, setFilterType] = useState<'currentMonth' | 'dateRange' | 'specificDate'>('currentMonth');
  const [dateFilters, setDateFilters] = useState({
    startDate: '',
    endDate: '',
    specificDate: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });

  // Fetch current month timesheets by default
  const { 
    data: currentMonthData, 
    isLoading: isCurrentMonthLoading, 
    refetch: refetchCurrentMonth,
    error: currentMonthError 
  } = useQuery({
    queryKey: ['timesheets', 'currentMonth'],
    queryFn: () => timesheetService.getCurrentMonth(),
    enabled: filterType === 'currentMonth'
  });

  // Fetch filtered data based on filter type
  const { 
    data: filteredData, 
    isLoading: isFilteredLoading, 
    refetch: refetchFiltered 
  } = useQuery({
    queryKey: ['timesheets', 'filtered', filterType, dateFilters],
    queryFn: async () => {
      switch (filterType) {
        case 'dateRange':
          if (dateFilters.startDate && dateFilters.endDate) {
            return await timesheetService.filterByDateRange(dateFilters.startDate, dateFilters.endDate);
          }
          break;
        case 'specificDate':
          if (dateFilters.specificDate) {
            return await timesheetService.filterBySpecificDate(dateFilters.specificDate);
          }
          break;
        default:
          return null;
      }
      return null;
    },
    enabled: filterType !== 'currentMonth' && 
      ((filterType === 'dateRange' && Boolean(dateFilters.startDate && dateFilters.endDate)) ||
       (filterType === 'specificDate' && Boolean(dateFilters.specificDate)))
  });

  // Get categories and statuses for dropdowns
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => timesheetService.getCategories()
  });

  const { data: statusesData } = useQuery({
    queryKey: ['statuses'],
    queryFn: () => timesheetService.getStatuses()
  });

  const handleCreateSuccess = () => {
    setIsCreateModalOpen(false);
    if (filterType === 'currentMonth') {
      refetchCurrentMonth();
    } else {
      refetchFiltered();
    }
  };

  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    setSelectedTimesheet(null);
    if (filterType === 'currentMonth') {
      refetchCurrentMonth();
    } else {
      refetchFiltered();
    }
  };

  const handleEdit = (timesheet: TimesheetData) => {
    setSelectedTimesheet(timesheet);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this timesheet?')) {
      try {
        await timesheetService.deleteTimesheet(id);
        if (filterType === 'currentMonth') {
          refetchCurrentMonth();
        } else {
          refetchFiltered();
        }
      } catch (error) {
        console.error('Failed to delete timesheet:', error);
        alert('Failed to delete timesheet. Please try again.');
      }
    }
  };

  const handleFilterChange = (newFilterType: typeof filterType, newDateFilters: typeof dateFilters) => {
    setFilterType(newFilterType);
    setDateFilters(newDateFilters);
  };

  // Determine which data to show
  const isLoading = filterType === 'currentMonth' ? isCurrentMonthLoading : isFilteredLoading;
  const currentData = filterType === 'currentMonth' ? currentMonthData : filteredData;
  const timesheets = currentData?.data?.timesheets || [];
  const summaryData = currentData?.data;

  if (currentMonthError) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error Loading Timesheets</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>Failed to load timesheet data. Please check your connection and try again.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              {isAdmin ? 'Timesheet Management' : 'My Timesheet'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {isAdmin ? 'Manage all employee timesheet entries' : 'Track your daily work hours and manage your timesheet entries'}
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {isAdmin ? 'Add Timesheet Entry' : 'Add My Timesheet'}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {summaryData && (
          <TimesheetSummaryCards 
            summaryData={summaryData}
            isLoading={isLoading}
          />
        )}

        {/* Filters */}
        <TimesheetFilters
          filterType={filterType}
          dateFilters={dateFilters}
          onFilterChange={handleFilterChange}
          isLoading={isLoading}
        />

        {/* Timesheet Table */}
        <TimesheetTable
          timesheets={timesheets}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          categories={categoriesData?.data || []}
          statuses={statusesData?.data || []}
        />

        {/* Modals */}
        {isCreateModalOpen && (
          <TimesheetCreateModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onSuccess={handleCreateSuccess}
          />
        )}

        {isEditModalOpen && selectedTimesheet && (
          <TimesheetEditModal
            isOpen={isEditModalOpen}
            timesheet={selectedTimesheet}
            onClose={() => {
              setIsEditModalOpen(false);
              setSelectedTimesheet(null);
            }}
            onSuccess={handleEditSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default TimesheetDashboard;
