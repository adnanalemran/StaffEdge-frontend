import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiPower,

} from 'react-icons/fi';
import {
  BsCalendar3,
  BsPower
} from 'react-icons/bs';
import toast from 'react-hot-toast';

import { holidayService, Holiday, CreateHoliday, UpdateHoliday } from '../services/holidayService';
import Loader from '../components/common/Loader';
import DataTable from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import Label from '../components/form/Label';
import Input from '../components/form/input/InputField';
import TextArea from '../components/form/input/TextArea';
import DatePicker from '../components/form/date-picker';




const HolidayManagement: React.FC = () => {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<Holiday | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateHoliday>({
    name: '',
    date: '',
    description: '',
    type: '',
    isRecurring: false
  });

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      description: '',
      type: '',
      isRecurring: false
    });
  };




  const loadHolidays = async () => {
    try {
      setLoading(true);
      const data = await holidayService.getAllHolidays();
      setHolidays(data);
    } catch (error) {
      console.error('Error loading holidays:', error);
      toast.error('Failed to load holidays');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHolidays();
  }, []);

  const handleAddHoliday = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setSelectedHoliday(holiday);
    setFormData({
      name: holiday.name,
      date: holiday.date,
      description: holiday.description || '',
      type: holiday.type || '',
      isRecurring: holiday.isRecurring
    });
    setIsEditModalOpen(true);
  };

  const handleSubmitAdd = async () => {
    try {
      await holidayService.createHoliday(formData);
      setIsAddModalOpen(false);
      resetForm();
      await loadHolidays();
      toast.success(`Holiday "${formData.name}" created successfully!`);
    } catch (error) {
      console.error('Error creating holiday:', error);
      toast.error('Failed to create holiday');
    }
  };

  const handleSubmitEdit = async () => {
    if (!selectedHoliday) return;

    try {
      const updateData: UpdateHoliday = {
        ...formData,
        isActive: selectedHoliday.isActive
      };
      await holidayService.updateHoliday(selectedHoliday.id, updateData);
      setIsEditModalOpen(false);
      setSelectedHoliday(null);
      resetForm();
      await loadHolidays();
      toast.success(`Holiday "${formData.name}" updated successfully!`);
    } catch (error) {
      console.error('Error updating holiday:', error);
      toast.error('Failed to update holiday');
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setIsEditModalOpen(false);
    setSelectedHoliday(null);
    resetForm();
  };



  const handleDeleteHoliday = async (holiday: Holiday) => {
    if (window.confirm(`Are you sure you want to delete "${holiday.name}"?`)) {
      try {
        await holidayService.deleteHoliday(holiday.id);
        await loadHolidays();
        toast.success(`Holiday "${holiday.name}" deleted successfully!`);
      } catch (error) {
        console.error('Error deleting holiday:', error);
        toast.error(`Failed to delete holiday "${holiday.name}"`);
      }
    }
  };

  const handleToggleStatus = async (holiday: Holiday) => {
    try {
      await holidayService.toggleHolidayStatus(holiday.id, !holiday.isActive);
      await loadHolidays();
      toast.success(`Holiday "${holiday.name}" status updated successfully!`);
    } catch (error) {
      console.error('Error toggling holiday status:', error);
      toast.error(`Failed to update holiday "${holiday.name}" status`);
    }
  };



  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };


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
        <span className={`px-2 py-1 rounded-full text-xs ${holiday.isRecurring ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}>
          {holiday.isRecurring ? 'Yes' : 'No'}
        </span>
      )
    },
    {
      key: 'isActive' as const,
      header: 'Status',
      render: (_value: unknown, holiday: Holiday) => (
        <span className={`px-2 py-1 rounded-full text-xs ${holiday.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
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
            className={`p-1 rounded ${holiday.isActive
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
      <div className="flex justify-between">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Holiday Management</h1>
          <p className="text-gray-600">Manage company holidays and special occasions</p>
        </div>

        <div className="">
        
          <button
            onClick={handleAddHoliday}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiPlus className="h-4 w-4 mr-2" />
            Add Holiday
          </button>
        </div>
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



      </div>

      {/* Holidays Table */}
      <div className="bg-white rounded-lg shadow-sm border">
        <DataTable
          data={holidays}
          columns={columns}
          searchable={false} // We have our own search
        />
      </div>

      {/* Add Holiday Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        size="lg"
        
      >
        <Modal.Header onClose={handleCloseModal}>
          <Modal.Title>Add New Holiday</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <form className="space-y-4">
            <div>
              <Label>
                Holiday Name *
              </Label>

              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}

                placeholder="Enter holiday name"

              />
            </div>

            <div>
              <Label>
                Date *
              </Label>
              <DatePicker
                id="holiday-date"
                mode="single"
                defaultDate={formData.date}
                onChange={(selectedDates) => {
                  if (selectedDates.length > 0) {
                    const date = selectedDates[0];
                    const formattedDate = date.toISOString().split('T')[0];
                    setFormData({ ...formData, date: formattedDate });
                  }
                }}
                placeholder="Select holiday date"
              />
            </div>

            <div>
              <Label>
                Type
              </Label>
              <Input
                type="text"
                value={formData.type || ''}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                placeholder="e.g., National, Religious, Company"
              />
            </div>

            <div>
              <Label>
                Description
              </Label>
              <TextArea
                value={formData.description || ''}
                onChange={(value: string) => setFormData({ ...formData, description: value })}
                rows={3}
                placeholder="Enter description (optional)"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isRecurring"
                checked={formData.isRecurring}
                onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="isRecurring" className="ml-2 text-sm text-gray-700">
                Recurring holiday (occurs every year)
              </label>
            </div>
          </form>
        </Modal.Body>

        <Modal.Footer>
          <button
            onClick={handleCloseModal}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmitAdd}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Holiday
          </button>
        </Modal.Footer>
      </Modal>

      {/* Edit Holiday Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        size="md"
      >
        <Modal.Header onClose={handleCloseModal}>
          <Modal.Title>Edit Holiday</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Holiday Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter holiday name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <DatePicker
                id="edit-holiday-date"
                mode="single"
                defaultDate={formData.date}
                onChange={(selectedDates) => {
                  if (selectedDates.length > 0) {
                    const date = selectedDates[0];
                    const formattedDate = date.toISOString().split('T')[0];
                    setFormData({ ...formData, date: formattedDate });
                  }
                  

                  
                }}

                
                placeholder="Select holiday date"
              />


     <DatePicker
            id="date-picker"
            label="Date Picker Input"
            placeholder="Select a date"
            onChange={(dates, currentDateString) => {
              // Handle your logic
              console.log({ dates, currentDateString });
            }}
          />

            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <input
                type="text"
                value={formData.type || ''}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., National, Religious, Company"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Enter description (optional)"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="editIsRecurring"
                checked={formData.isRecurring}
                onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="editIsRecurring" className="ml-2 text-sm text-gray-700">
                Recurring holiday (occurs every year)
              </label>
            </div>
          </form>
        </Modal.Body>

        <Modal.Footer>
          <button
            onClick={handleCloseModal}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmitEdit}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Update Holiday
          </button>
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default HolidayManagement;
