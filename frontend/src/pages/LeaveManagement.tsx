import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageBreadcrumb from '../components/common/PageBreadCrumb';
import PageMeta from '../components/common/PageMeta';
import DataTable from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import { leaveService, Leave, CreateLeave, UpdateLeave } from '../services/leaveService';

interface ApiError extends Error {
  response?: {
    data?: {
      message?: string;
    };
  };
}

interface ApiError extends Error {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const LeaveManagement: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const queryClient = useQueryClient();

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Fetch all leaves
  const { data: leaves = [], isLoading, error } = useQuery({
    queryKey: ['leaves'],
    queryFn: leaveService.getAllLeaves
  });

  // Create leave mutation
  const createMutation = useMutation({
    mutationFn: leaveService.createLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      setIsCreateModalOpen(false);
      showNotification('success', 'Leave category created successfully!');
    },
    onError: (error: Error) => {
      const apiError = error as ApiError;
      const message = apiError.response?.data?.message || error.message || 'Failed to create leave category';
      showNotification('error', message);
    }
  });

  // Update leave mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateLeave }) => 
      leaveService.updateLeave(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      setIsEditModalOpen(false);
      setSelectedLeave(null);
      showNotification('success', 'Leave category updated successfully!');
    },
    onError: (error: Error) => {
      const apiError = error as ApiError;
      const message = apiError.response?.data?.message || error.message || 'Failed to update leave category';
      showNotification('error', message);
    }
  });

  // Delete leave mutation
  const deleteMutation = useMutation({
    mutationFn: leaveService.deleteLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      setIsDeleteModalOpen(false);
      setSelectedLeave(null);
      showNotification('success', 'Leave category deleted successfully!');
    },
    onError: (error: Error) => {
      const apiError = error as ApiError;
      const message = apiError.response?.data?.message || error.message || 'Failed to delete leave category';
      showNotification('error', message);
    }
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => 
      leaveService.toggleLeaveStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      showNotification('success', 'Leave category status updated successfully!');
    },
    onError: (error: Error) => {
      const apiError = error as ApiError;
      const message = apiError.response?.data?.message || error.message || 'Failed to update status';
      showNotification('error', message);
    }
  });

  const handleEdit = useCallback((leave: Leave) => {
    setSelectedLeave(leave);
    setIsEditModalOpen(true);
  }, []);

  const handleDelete = useCallback((leave: Leave) => {
    setSelectedLeave(leave);
    setIsDeleteModalOpen(true);
  }, []);

  const handleToggleStatus = useCallback((leave: Leave) => {
    toggleStatusMutation.mutate({ id: leave.id, isActive: !leave.isActive });
  }, [toggleStatusMutation]);

  // Define table columns
  const columns = useMemo(() => [
    {
      key: 'name',
      header: 'Name',
      render: (_: unknown, row: Leave) => (
        <div className="flex items-center">
          {row.color && (
            <div 
              className="w-4 h-4 rounded-full mr-3" 
              style={{ backgroundColor: row.color }}
            ></div>
          )}
          <div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {row.name}
            </div>
            {row.description && (
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {row.description}
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'allowedDays',
      header: 'Allowed Days',
      render: (_: unknown, row: Leave) => (
        <span className="text-sm text-gray-900 dark:text-white">
          {row.allowedDays} days
        </span>
      )
    },
    {
      key: 'carryForward',
      header: 'Carry Forward',
      render: (_: unknown, row: Leave) => (
        <span className="text-sm text-gray-900 dark:text-white">
          {row.isCarryForward ? (
            <span className="text-green-600 dark:text-green-400">
              Yes ({row.maxCarryForwardDays} days max)
            </span>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">No</span>
          )}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (_: unknown, row: Leave) => (
        <span 
          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
            row.isActive 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_: unknown, row: Leave) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleEdit(row)}
            className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm font-medium"
          >
            Edit
          </button>
          <button
            onClick={() => handleToggleStatus(row)}
            className={`text-sm font-medium ${
              row.isActive 
                ? 'text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300'
                : 'text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300'
            }`}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
          >
            Delete
          </button>
        </div>
      )
    }
  ], [handleEdit, handleToggleStatus, handleDelete]);

  if (error) {
    return (
      <div className="text-center text-red-500 p-8">
        <p>Error loading leave categories: {(error as Error).message}</p>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Leave Management | Admin Dashboard"
        description="Manage leave categories and settings"
      />
      <PageBreadcrumb pageTitle="Leave Management" />
      
      {/* Notification */}
      {notification && (
        <div className={`mb-4 p-4 rounded-md ${
          notification.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {notification.type === 'success' ? (
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">
                {notification.message}
              </p>
            </div>
            <div className="ml-auto pl-3">
              <div className="-mx-1.5 -my-1.5">
                <button
                  onClick={() => setNotification(null)}
                  className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    notification.type === 'success'
                      ? 'text-green-500 hover:bg-green-100 focus:ring-green-600'
                      : 'text-red-500 hover:bg-red-100 focus:ring-red-600'
                  }`}
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Categories</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage leave types and their settings for your organization
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Leave Category
          </button>
        </div>

        {/* Leave Categories DataTable */}
        <DataTable
          columns={columns}
          data={leaves}
          loading={isLoading}
          emptyMessage="No leave categories found. Get started by creating your first leave category."
          searchable={true}
          searchPlaceholder="Search leave categories..."
          searchableColumns={['name', 'description']}
          pagination={true}
          pageSize={10}
          showSerialNumber={false}
          className="bg-white dark:bg-gray-900"
        />
      </div>

      {/* Create Modal */}
      <CreateLeaveModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => createMutation.mutate(data)}
        isLoading={createMutation.isPending}
      />

      {/* Edit Modal */}
      <EditLeaveModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedLeave(null);
        }}
        onSubmit={(data) => 
          selectedLeave && updateMutation.mutate({ id: selectedLeave.id, data })
        }
        leave={selectedLeave}
        isLoading={updateMutation.isPending}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedLeave(null);
        }}
        onConfirm={() => selectedLeave && deleteMutation.mutate(selectedLeave.id)}
        leaveName={selectedLeave?.name || ''}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

// Create Leave Modal Component
const CreateLeaveModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateLeave) => void;
  isLoading: boolean;
}> = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<CreateLeave>({
    name: '',
    description: '',
    allowedDays: 1,
    isCarryForward: false,
    maxCarryForwardDays: 0,
    color: '#3B82F6'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleClose = () => {
    setFormData({
      name: '',
      description: '',
      allowedDays: 1,
      isCarryForward: false,
      maxCarryForwardDays: 0,
      color: '#3B82F6'
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <Modal.Header onClose={handleClose}>
        <Modal.Title>Create Leave Category</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., Annual Leave, Sick Leave"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
              placeholder="Optional description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Allowed Days *
            </label>
            <input
              type="number"
              required
              min="1"
              max="365"
              value={formData.allowedDays}
              onChange={(e) => setFormData({ ...formData, allowedDays: parseInt(e.target.value) })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Color
            </label>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isCarryForward"
              checked={formData.isCarryForward}
              onChange={(e) => setFormData({ 
                ...formData, 
                isCarryForward: e.target.checked,
                maxCarryForwardDays: e.target.checked ? formData.maxCarryForwardDays : 0
              })}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="isCarryForward" className="ml-2 block text-sm text-gray-900 dark:text-white">
              Allow carry forward to next year
            </label>
          </div>

          {formData.isCarryForward && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Carry Forward Days
              </label>
              <input
                type="number"
                min="0"
                max="365"
                value={formData.maxCarryForwardDays}
                onChange={(e) => setFormData({ ...formData, maxCarryForwardDays: parseInt(e.target.value) })}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </form>
      </Modal.Body>

      <Modal.Footer>
        <button
          type="button"
          onClick={handleClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isLoading ? 'Creating...' : 'Create'}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

// Edit Leave Modal Component
const EditLeaveModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: UpdateLeave) => void;
  leave: Leave | null;
  isLoading: boolean;
}> = ({ isOpen, onClose, onSubmit, leave, isLoading }) => {
  const [formData, setFormData] = useState<UpdateLeave>({
    name: '',
    description: '',
    allowedDays: 1,
    isActive: true,
    isCarryForward: false,
    maxCarryForwardDays: 0,
    color: '#3B82F6'
  });

  useEffect(() => {
    if (leave) {
      setFormData({
        name: leave.name,
        description: leave.description || '',
        allowedDays: leave.allowedDays,
        isActive: leave.isActive,
        isCarryForward: leave.isCarryForward,
        maxCarryForwardDays: leave.maxCarryForwardDays,
        color: leave.color || '#3B82F6'
      });
    }
  }, [leave]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header onClose={onClose}>
        <Modal.Title>Edit Leave Category</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Allowed Days *
            </label>
            <input
              type="number"
              required
              min="1"
              max="365"
              value={formData.allowedDays}
              onChange={(e) => setFormData({ ...formData, allowedDays: parseInt(e.target.value) })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Color
            </label>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900 dark:text-white">
              Active
            </label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="editIsCarryForward"
              checked={formData.isCarryForward}
              onChange={(e) => setFormData({ 
                ...formData, 
                isCarryForward: e.target.checked,
                maxCarryForwardDays: e.target.checked ? formData.maxCarryForwardDays : 0
              })}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="editIsCarryForward" className="ml-2 block text-sm text-gray-900 dark:text-white">
              Allow carry forward to next year
            </label>
          </div>

          {formData.isCarryForward && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Carry Forward Days
              </label>
              <input
                type="number"
                min="0"
                max="365"
                value={formData.maxCarryForwardDays}
                onChange={(e) => setFormData({ ...formData, maxCarryForwardDays: parseInt(e.target.value) })}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </form>
      </Modal.Body>

      <Modal.Footer>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isLoading ? 'Updating...' : 'Update'}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

// Delete Confirmation Modal Component
const DeleteConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  leaveName: string;
  isLoading: boolean;
}> = ({ isOpen, onClose, onConfirm, leaveName, isLoading }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header onClose={onClose}>
        <Modal.Title>Delete Leave Category</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to delete "{leaveName}"? This action cannot be undone.
        </p>
      </Modal.Body>

      <Modal.Footer>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
        >
          {isLoading ? 'Deleting...' : 'Delete'}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default LeaveManagement;
