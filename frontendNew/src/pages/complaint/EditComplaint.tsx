import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';

import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import Select from '../../components/common/Select';
import TextArea from '../../components/form/input/TextArea';
import Button from '../../components/ui/button/Button';
import http from '../../utils/http';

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

const EditComplaint = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch complaint data
  const { data: complaint, isLoading, error } = useQuery({
    queryKey: ['complaint', id],
    queryFn: async () => {
      const res = await http.get(`/complaints/${id}`);
      return res.data.data;
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EditComplaintFormData>({
    resolver: zodResolver(editComplaintSchema),
    defaultValues: {
      status: complaint?.status,
      priority: complaint?.priority,
      assign_task_name: complaint?.assign_task_name || '',
      admin_remarks: complaint?.admin_remarks || '',
    },
  });

  // Update form values when complaint data is loaded
  useEffect(() => {
    if (complaint) {
      reset({
        status: complaint.status,
        priority: complaint.priority,
        assign_task_name: complaint.assign_task_name || '',
        admin_remarks: complaint.admin_remarks || '',
      });
    }
  }, [complaint, reset]);

  const onSubmit = async (data: EditComplaintFormData) => {
    try {
      setIsSubmitting(true);
      const response = await http.put(`/complaints/${id}/status`, data);

      if (response.data.status === 'success') {
        toast.success('Complaint updated successfully');
        navigate('/complaints');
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 text-lg">Error loading complaint. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageMeta title="Edit Complaint" description="Nogor Probaho" />
      <PageBreadcrumb pageTitle="Edit Complaint" />

      <ComponentCard title="Edit Complaint Status">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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

            <div className="md:col-span-2">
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

            <div className="md:col-span-2">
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
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              variant="outline"
              onClick={() => navigate('/complaints')}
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
      </ComponentCard>
    </div>
  );
};

export default EditComplaint; 