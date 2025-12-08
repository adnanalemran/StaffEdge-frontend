import { createFileRoute } from '@tanstack/react-router'
import LeaveManage from '@/features/leave/leave-manage'

export const Route = createFileRoute('/_authenticated/leave/leave-manage/')({
  component: LeaveManage,
})
