import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import http from '../../utils/http';
import Select from '../common/Select';
import TextArea from '../form/input/TextArea';
import Button from '../ui/button/Button';

const editComplaintSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'resolved', 'rejected'], {
    message: 'Status is required',
  }),
  priority: z.enum(['low', 'medium', 'high', 'urgent'], {
    message: 'Priority is required',
  }),
  assign_task_name: z.string().max(255).optional(),
  admin_remarks: z.string().optional(),
});

type EditComplaintFormData = z.infer<typeof editComplaintSchema>;

interface EditComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: {
    id: number;
    status: string;
    priority: string;
    assign_task_name?: string;
    admin_remarks?: string;
  };
  onSuccess: () => void;
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const EditComplaintModal: React.FC<EditComplaintModalProps> = ({
  isOpen,
  onClose,
  complaint,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EditComplaintFormData>({
    resolver: zodResolver(editComplaintSchema),
    defaultValues: {
      status: complaint.status as EditComplaintFormData['status'],
      priority: complaint.priority as EditComplaintFormData['priority'],
      assign_task_name: complaint.assign_task_name || '',
      admin_remarks: complaint.admin_remarks || '',
    },
  });

  const onSubmit = async (data: EditComplaintFormData) => {
    try {
      setIsSubmitting(true);
      const response = await http.put(`/complaints/${complaint.id}/status`, data);

      if (response.data.status === 'success') {
        toast.success('Complaint updated successfully');
        onSuccess();
        onClose();
        reset();
      }
    } catch (error: any) {
      console.error('Update error:', error);
      if (error.response?.data?.errors) {
        Object.values(error.response.data.errors).forEach((messages: any) => {
          messages.forEach((message: string) => toast.error(message));
        });
      } else {
        toast.error(error.response?.data?.message || 'Failed to update complaint');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} />

        <div className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-900">Edit Complaint Status</h3>
            <p className="mt-1 text-sm text-gray-500">
              Update the status and details of complaint #{complaint.id}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    id="status"
                    label="Status"
                    required
                    options={STATUS_OPTIONS}
                    error={errors.status?.message}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                )}
              />
            </div>

            <div>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select
                    id="priority"
                    label="Priority"
                    required
                    options={PRIORITY_OPTIONS}
                    error={errors.priority?.message}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Assign Task Name
              </label>
              <Controller
                name="assign_task_name"
                control={control}
                render={({ field }) => (
                  <TextArea
                    placeholder="Enter task name"
                    rows={2}
                    error={!!errors.assign_task_name?.message}
                    hint={errors.assign_task_name?.message}
                    onChange={(value) => field.onChange(value)}
                    value={field.value || ''}
                  />
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Admin Remarks
              </label>
              <Controller
                name="admin_remarks"
                control={control}
                render={({ field }) => (
                  <TextArea
                    placeholder="Enter admin remarks"
                    rows={3}
                    error={!!errors.admin_remarks?.message}
                    hint={errors.admin_remarks?.message}
                    onChange={(value) => field.onChange(value)}
                    value={field.value || ''}
                  />
                )}
              />
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <button
                type="submit"
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm transition ${
                  isSubmitting 
                    ? "bg-brand-300 cursor-not-allowed opacity-50" 
                    : "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600"
                }`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Complaint'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditComplaintModal; 