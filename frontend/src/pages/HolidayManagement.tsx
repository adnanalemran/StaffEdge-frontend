import React, { useState, useEffect } from 'react';
import { 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiPower, 
  FiSearch 
} from 'react-icons/fi';
import { 
  BsCalendar3,
  BsPower 
} from 'react-icons/bs';

import { holidayService, Holiday, CreateHoliday, UpdateHoliday } from '../services/holidayService';
import Loader from '../components/common/Loader';
import DataTable from '../components/common/DataTable';

interface HolidayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (holiday: CreateHoliday | UpdateHoliday) => Promise<void>;
  holiday?: Holiday;
  isEdit?: boolean;
}

const HolidayModal: React.FC<HolidayModalProps> = ({ isOpen, onClose, onSubmit, holiday, isEdit = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    description: '',
    isActive: true,
    isRecurring: false,
    type: 'National'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (holiday && isEdit) {
      setFormData({
        name: holiday.name,
        date: holiday.date.split('T')[0], // Convert to YYYY-MM-DD format
        description: holiday.description || '',
        isActive: holiday.isActive,
        isRecurring: holiday.isRecurring,
        type: holiday.type || 'National'
      });
    } else {
      setFormData({
        name: '',
        date: '',
        description: '',
        isActive: true,
        isRecurring: false,
        type: 'National'
      });
    }
  }, [holiday, isEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await onSubmit(formData as UpdateHoliday);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { isActive, ...createData } = formData;
        await onSubmit(createData as CreateHoliday);
      }
      onClose();
    } catch (error) {
      console.error('Error saving holiday:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">
          {isEdit ? 'Edit Holiday' : 'Add New Holiday'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="National">National</option>
              <option value="Religious">Religious</option>
              <option value="Company">Company</option>
              <option value="Regional">Regional</option>
            </select>
          </div>

          {isEdit && (
            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Active</label>
            </div>
          )}
          
          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="isRecurring"
              checked={formData.isRecurring}
              onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="mr-2"
            />
            <label htmlFor="isRecurring" className="text-sm font-medium text-gray-700">Recurring (Every Year)</label>
          </div>
          
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const HolidayManagement: React.FC = () => {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<Holiday | undefined>();
  const [isEdit, setIsEdit] = useState(false);

  const loadHolidays = async () => {
    try {
      setLoading(true);
      const data = await holidayService.getAllHolidays();
      setHolidays(data);
    } catch (error) {
      console.error('Error loading holidays:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHolidays();
  }, []);

  const handleAddHoliday = () => {
    setSelectedHoliday(undefined);
    setIsEdit(false);
    setIsModalOpen(true);
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setSelectedHoliday(holiday);
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDeleteHoliday = async (holiday: Holiday) => {
    if (window.confirm(`Are you sure you want to delete "${holiday.name}"?`)) {
      try {
        await holidayService.deleteHoliday(holiday.id);
        await loadHolidays();
      } catch (error) {
        console.error('Error deleting holiday:', error);
      }
    }
  };

  const handleToggleStatus = async (holiday: Holiday) => {
    try {
      await holidayService.toggleHolidayStatus(holiday.id, !holiday.isActive);
      await loadHolidays();
    } catch (error) {
      console.error('Error toggling holiday status:', error);
    }
  };

  const handleModalSubmit = async (holidayData: CreateHoliday | UpdateHoliday) => {
    try {
      if (isEdit && selectedHoliday) {
        await holidayService.updateHoliday(selectedHoliday.id, holidayData as UpdateHoliday);
      } else {
        await holidayService.createHoliday(holidayData as CreateHoliday);
      }
      await loadHolidays();
    } catch (error) {
      console.error('Error saving holiday:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredHolidays = holidays.filter(holiday =>
    holiday.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    holiday.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    holiday.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeHolidays = holidays.filter(h => h.isActive).length;
  const upcomingHolidays = holidays.filter(h => 
    h.isActive && new Date(h.date) > new Date()
  ).length;

  const columns = [
    {
      key: 'name' as const,
      header: 'Name',
      render: (_value: unknown, holiday: Holiday) => (
        <div className="flex items-center">
          <BsCalendar3 className="h-4 w-4 text-blue-500 mr-2" />
          <span className="font-medium">{holiday.name}</span>
        </div>
      )
    },
    {
      key: 'date' as const,
      header: 'Date',
      render: (_value: unknown, holiday: Holiday) => formatDate(holiday.date)
    },
    {
      key: 'type' as const,
      header: 'Type',
      render: (_value: unknown, holiday: Holiday) => (
        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
          {holiday.type || 'N/A'}
        </span>
      )
    },
    {
      key: 'isRecurring' as const,
      header: 'Recurring',
      render: (_value: unknown, holiday: Holiday) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          holiday.isRecurring ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {holiday.isRecurring ? 'Yes' : 'No'}
        </span>
      )
    },
    {
      key: 'isActive' as const,
      header: 'Status',
      render: (_value: unknown, holiday: Holiday) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          holiday.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {holiday.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'actions' as const,
      header: 'Actions',
      render: (_value: unknown, holiday: Holiday) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEditHoliday(holiday)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Edit"
          >
            <FiEdit className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleToggleStatus(holiday)}
            className={`p-1 rounded ${
              holiday.isActive 
                ? 'text-red-600 hover:bg-red-50' 
                : 'text-green-600 hover:bg-green-50'
            }`}
            title={holiday.isActive ? 'Deactivate' : 'Activate'}
          >
            {holiday.isActive ? <FiPower className="h-4 w-4" /> : <BsPower className="h-4 w-4" />}
          </button>
          <button
            onClick={() => handleDeleteHoliday(holiday)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Holiday Management</h1>
        <p className="text-gray-600">Manage company holidays and special occasions</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BsCalendar3 className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Holidays</p>
              <p className="text-2xl font-semibold text-gray-900">{holidays.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiPower className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Holidays</p>
              <p className="text-2xl font-semibold text-gray-900">{activeHolidays}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BsCalendar3 className="h-5 w-5 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-semibold text-gray-900">{upcomingHolidays}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions and Search */}
      <div className="flex justify-between items-center mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search holidays..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <button
          onClick={handleAddHoliday}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus className="h-4 w-4 mr-2" />
          Add Holiday
        </button>
      </div>

      {/* Holidays Table */}
      <div className="bg-white rounded-lg shadow-sm border">
        <DataTable
          data={filteredHolidays}
          columns={columns}
          searchable={false} // We have our own search
        />
      </div>

      {/* Modal */}
      <HolidayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        holiday={selectedHoliday}
        isEdit={isEdit}
      />
    </div>
  );
};

export default HolidayManagement;
