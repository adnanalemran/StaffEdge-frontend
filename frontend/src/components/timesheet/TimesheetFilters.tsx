import React from 'react';

interface DateFilters {
  startDate: string;
  endDate: string;
  specificDate: string;
  month: number;
  year: number;
}

interface TimesheetFiltersProps {
  filterType: 'currentMonth' | 'dateRange' | 'specificDate';
  dateFilters: DateFilters;
  onFilterChange: (filterType: 'currentMonth' | 'dateRange' | 'specificDate', dateFilters: DateFilters) => void;
  isLoading: boolean;
}

const TimesheetFilters: React.FC<TimesheetFiltersProps> = ({
  filterType,
  dateFilters,
  onFilterChange,
  isLoading
}) => {
  const handleFilterTypeChange = (newFilterType: typeof filterType) => {
    onFilterChange(newFilterType, dateFilters);
  };

  const handleDateChange = (key: keyof DateFilters, value: string | number) => {
    const newDateFilters = { ...dateFilters, [key]: value };
    onFilterChange(filterType, newDateFilters);
  };

  const generateMonthOptions = () => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months.map((month, index) => (
      <option key={index} value={index + 1}>{month}</option>
    ));
  };

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear - 2; year <= currentYear + 1; year++) {
      years.push(year);
    }
    return years.map(year => (
      <option key={year} value={year}>{year}</option>
    ));
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <div className="flex flex-col space-y-4">
        {/* Filter Type Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => handleFilterTypeChange('currentMonth')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                filterType === 'currentMonth'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              disabled={isLoading}
            >
              Current Month
            </button>
            <button
              onClick={() => handleFilterTypeChange('dateRange')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                filterType === 'dateRange'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              disabled={isLoading}
            >
              Date Range
            </button>
            <button
              onClick={() => handleFilterTypeChange('specificDate')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                filterType === 'specificDate'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              disabled={isLoading}
            >
              Specific Date
            </button>
          </nav>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {filterType === 'currentMonth' && (
            <>
              <div>
                <label htmlFor="month" className="block text-sm font-medium text-gray-700">
                  Month
                </label>
                <select
                  id="month"
                  value={dateFilters.month}
                  onChange={(e) => handleDateChange('month', parseInt(e.target.value))}
                  disabled={isLoading}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {generateMonthOptions()}
                </select>
              </div>
              <div>
                <label htmlFor="year" className="block text-sm font-medium text-gray-700">
                  Year
                </label>
                <select
                  id="year"
                  value={dateFilters.year}
                  onChange={(e) => handleDateChange('year', parseInt(e.target.value))}
                  disabled={isLoading}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {generateYearOptions()}
                </select>
              </div>
            </>
          )}

          {filterType === 'dateRange' && (
            <>
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                  Start Date
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={dateFilters.startDate}
                  onChange={(e) => handleDateChange('startDate', e.target.value)}
                  disabled={isLoading}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                  End Date
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={dateFilters.endDate}
                  onChange={(e) => handleDateChange('endDate', e.target.value)}
                  disabled={isLoading}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </>
          )}

          {filterType === 'specificDate' && (
            <div>
              <label htmlFor="specificDate" className="block text-sm font-medium text-gray-700">
                Select Date
              </label>
              <input
                type="date"
                id="specificDate"
                value={dateFilters.specificDate}
                onChange={(e) => handleDateChange('specificDate', e.target.value)}
                disabled={isLoading}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          )}
        </div>

        {/* Filter Info */}
        <div className="text-sm text-gray-600">
          {filterType === 'currentMonth' && (
            <p>Showing timesheets for the current month</p>
          )}
          {filterType === 'dateRange' && dateFilters.startDate && dateFilters.endDate && (
            <p>Showing timesheets from {dateFilters.startDate} to {dateFilters.endDate}</p>
          )}
          {filterType === 'specificDate' && dateFilters.specificDate && (
            <p>Showing timesheets for {dateFilters.specificDate}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimesheetFilters;
