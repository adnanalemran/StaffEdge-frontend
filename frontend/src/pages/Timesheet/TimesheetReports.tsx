import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { timesheetService, TimesheetReport, Status } from '../../services/timesheetService';
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router';
import { Table } from '../../components/ui/table';
import DataTable from '../../components/common/DataTable';
import { head } from 'lodash';
import SummaryCards from './status/SummaryCards';
import Input from '../../components/form/input/InputField';
import Label from '../../components/form/Label';
import moment from 'moment';
import Button from '../../components/ui/button/Button';
import { FiTrash2 } from 'react-icons/fi';

const TimesheetReports: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  const isAdmin = userRole === 0;
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  // Fetch reports
  const { data: reportData, isLoading, error } = useQuery({
    queryKey: ['timesheetReports', dateRange.startDate, dateRange.endDate],
    queryFn: () => timesheetService.getTimesheetReports(dateRange.startDate, dateRange.endDate)
  });

  // Fetch summary statistics
  const { data: summaryData } = useQuery({
    queryKey: ['timesheetSummary', dateRange.startDate, dateRange.endDate],
    queryFn: () => timesheetService.getTimesheetSummary(dateRange.startDate, dateRange.endDate)
  });

  const handleDateRangeChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };



  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading reports. Please try again.</p>
      </div>
    );
  }



  const columns = [
    {
      key: 'date' as const,
      header: 'Date',
      render: (_value: unknown, row: TimesheetReport) => moment(row.date).format('DD/MM/YYYY')
    },
    {
      key: 'task' as const,
      header: 'Task',
      render: (_value: unknown, row: TimesheetReport) => (
        <div className="max-w-xs truncate">{row.task}</div>
      )
    },
    // {
    //   key: 'category' as const,
    //   header: 'Category',
    //   render: (_value: unknown, row: TimesheetReport) => (
    //     <div className="max-w-xs truncate">{row.category}</div>
    //   )
    // },
    {
      key: 'workingHours' as const,
      header: 'Hours',
      render: (_value: unknown, row: TimesheetReport) => (
        <div className="max-w-xs truncate">{row.workingHours} Hr</div>
      )
    },
    {
      key: 'checkInOut' as const,
      header: 'Check In/Out',
      render: (_value: unknown, row: TimesheetReport) => (
        <>
          {row.checkInTime && row.checkOutTime ? (
            <div>
              <div>{moment(row.checkInTime, 'HH:mm').format('LT')} - {moment(row.checkOutTime, 'HH:mm').format('LT')}</div>
              {row.breakStartTime && row.breakEndTime && (
                <div className="text-xs text-gray-400">
                  Break: {moment(row.breakStartTime, 'HH:mm').format('LT')} - {moment(row.breakEndTime, 'HH:mm').format('LT')}
                </div>
              )}
            </div>
          ) : (
            '-'
          )}
        </>
      )
    },
    {
      key: 'status' as const,
      header: 'Status',
      render: (_value: unknown, row: TimesheetReport) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.status === Status.Approved ? 'bg-green-100 text-green-800' :
          row.status === Status.Submitted ? 'bg-yellow-100 text-yellow-800' :
            row.status === Status.Rejected ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
          }`}>
          {row.status === Status.Approved ? 'Approved' :
            row.status === Status.Submitted ? 'Submitted' :
              row.status === Status.Rejected ? 'Rejected' :
                row.status === Status.Draft ? 'Draft' : 'Revised'}
        </span>
      )
    },
    {
      key: 'workLocation' as const,
      header: 'Location',
      render: (_value: unknown, row: TimesheetReport) => (
        <div className="max-w-xs truncate">{row.workLocation || '-'}</div>
      )
    }
    ,{
      key: 'Action ' as const,
      header: 'Action',
      render: (_value: unknown, row: TimesheetReport) => (
          <div className="flex items-center gap-2">
          <Button
          disabled
            // onClick={() => handleEdit(row)}
            variant='outline'
            size='sm'
          >Edit

          </Button>

          <Button
            // onClick={() => handleDelete(row)}
            size='sm'
            variant='danger'
            disabled
          >
            <FiTrash2 />
            Delete

          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">
            My Timesheet Reports
          </h1>
          <Link
            to="/timesheet/create"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Add New Entry
          </Link>

        </div>

        {/* Date Range Filter */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
              Start Date
            </Label>
            <Input
              type="date"
              id="startDate"
              value={dateRange.startDate}
              onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <Label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
              End Date
            </Label>
            <Input
              type="date"
              id="endDate"
              value={dateRange.endDate}
              onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        </div>
        <div className="  py-5 ">
          <DataTable pagination={true} searchable={true} emptyMessage="No timesheet entries found. Get started by creating your first timesheet entry." data={reportData?.data ?? []} columns={columns} />
        </div>
      </div>

      {/* Summary Cards
      <SummaryCards data={summaryData?.data} /> */}

    </div>
  );
};

export default TimesheetReports;
