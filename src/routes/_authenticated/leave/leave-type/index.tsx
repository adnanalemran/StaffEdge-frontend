import { createFileRoute } from '@tanstack/react-router'
import LeaveType from '@/features/leave/leave-type'

export const Route = createFileRoute('/_authenticated/leave/leave-type/')({
  component: LeaveType,
})
