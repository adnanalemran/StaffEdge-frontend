import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { timeSheetApi, DailySheet } from '../services/timeSheetApi';

// Query keys
export const QUERY_KEYS = {
  TIME_SHEETS: ['timeSheets'],
  USERS: ['users'],
} as const;

// Custom hooks for time sheets
export const useTimeSheets = () => {
  return useQuery({
    queryKey: QUERY_KEYS.TIME_SHEETS,
    queryFn: timeSheetApi.getTimeSheets,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: QUERY_KEYS.USERS,
    queryFn: timeSheetApi.getUsers,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useCreateTimeSheet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: timeSheetApi.createTimeSheet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TIME_SHEETS });
      toast.success('Time Sheet Created Successfully!', {
        style: { zIndex: 100000 },
      });
    },
    onError: (error) => {
      console.error('Create time sheet error:', error);
      toast.error('Failed to create Time Sheet!', {
        style: { zIndex: 100000 },
      });
    },
  });
};

export const useUpdateTimeSheet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<DailySheet> }) =>
      timeSheetApi.updateTimeSheet(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TIME_SHEETS });
      toast.success('Time Sheet Updated Successfully!', {
        style: { zIndex: 100000 },
      });
    },
    onError: (error) => {
      console.error('Update time sheet error:', error);
      toast.error('Failed to update Time Sheet!', {
        style: { zIndex: 100000 },
      });
    },
  });
};

export const useDeleteTimeSheet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: timeSheetApi.deleteTimeSheet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TIME_SHEETS });
      toast.success('Time Sheet deleted successfully!', {
        style: { zIndex: 100000 },
      });
    },
    onError: (error) => {
      console.error('Delete time sheet error:', error);
      toast.error('Failed to delete Time Sheet!', {
        style: { zIndex: 100000 },
      });
    },
  });
};
