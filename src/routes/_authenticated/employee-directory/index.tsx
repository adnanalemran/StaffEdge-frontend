import { createFileRoute } from '@tanstack/react-router'
import { EmployeeDirectory } from '@/features/employee-directory'

export const Route = createFileRoute('/_authenticated/employee-directory/')({
  component: EmployeeDirectory,
})
