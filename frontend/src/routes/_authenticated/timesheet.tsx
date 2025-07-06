import { createFileRoute } from '@tanstack/react-router'
import TimesheetPage from '@/features/timesheet'

export const Route = createFileRoute('/_authenticated/timesheet')({
  component: TimesheetPage,
}) 