import { useState } from 'react'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { DataTable } from '@/components/reused/table/data-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { useColumns, LeaveRequest } from './components/columns'
import { ApplyLeaveDialog } from './components/apply-leave-dialog'
import { ApproveDialog } from './components/approve-dialog'
import { DenyDialog } from './components/deny-dialog'
import { CancelDialog } from './components/cancel-dialog'
import { ViewDialog } from './components/view-dialog'
import { LeaveBalanceCard } from './components/leave-balance-card'
import { useAuthStore } from '@/stores/auth-store'

function LeaveManage() {
  const { auth } = useAuthStore()
  const userRole = auth.user?.userRole ?? 0
  const userId = auth.user?.id

  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false)
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isDenyDialogOpen, setIsDenyDialogOpen] = useState(false)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedLeaveId, setSelectedLeaveId] = useState<number | null>(null)
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null)

  const { data: leaves = [], isLoading } = useQuery({
    queryKey: ['Leave'],
    queryFn: async () => {
      const res = await http.get('/Leave')
      // Map the API response to match our LeaveRequest type
      return res?.data?.map((leave: any) => ({
        id: leave.id,
        employeeId: leave.employeeId,
        employeeName: leave.employeeName || leave.employee?.name || 'Unknown',
        leaveBalanceId: leave.leaveBalanceId,
        leaveBalanceName: leave.leaveBalanceName || 'Unknown',
        startDate: leave.startDate,
        endDate: leave.endDate,
        days: leave.numberOfDays || 0,
        status: leave.statusName || leave.status || 'Pending',
        reason: leave.reason || '',
        description: leave.description,
        appliedDate: leave.createdAt,
        denialReason: leave.rejectionReason,
      })) || []
    },
  })

  const handleApprove = (id: number) => {
    setSelectedLeaveId(id)
    setIsApproveDialogOpen(true)
  }

  const handleDeny = (id: number) => {
    setSelectedLeaveId(id)
    setIsDenyDialogOpen(true)
  }

  const handleCancel = (id: number) => {
    setSelectedLeaveId(id)
    setIsCancelDialogOpen(true)
  }

  const handleView = (leave: LeaveRequest) => {
    setSelectedLeave(leave)
    setIsViewDialogOpen(true)
  }

  const columns = useColumns(handleApprove, handleDeny, handleCancel, handleView, userRole, userId)

  return (
    <div>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Leave Management</h2>
            <p className='text-muted-foreground'>
              Manage and review leave requests. Apply for leave, approve, or deny requests.
            </p>
          </div>
          <Button className='space-x-1' onClick={() => setIsApplyDialogOpen(true)}>
            <span>Apply for Leave</span> <Plus size={18} />
          </Button>
        </div>

        <LeaveBalanceCard />

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>Loading leave requests...</p>
            </div>
          </div>
        ) : (
          <DataTable columns={columns} data={leaves} />
        )}

        <ApplyLeaveDialog
          open={isApplyDialogOpen}
          onOpenChange={setIsApplyDialogOpen}
        />

        <ApproveDialog
          open={isApproveDialogOpen}
          onOpenChange={setIsApproveDialogOpen}
          leaveId={selectedLeaveId}
        />

        <DenyDialog
          open={isDenyDialogOpen}
          onOpenChange={setIsDenyDialogOpen}
          leaveId={selectedLeaveId}
        />

        <CancelDialog
          open={isCancelDialogOpen}
          onOpenChange={setIsCancelDialogOpen}
          leaveId={selectedLeaveId}
        />

        <ViewDialog
          open={isViewDialogOpen}
          onOpenChange={setIsViewDialogOpen}
          leave={selectedLeave}
        />
      </Main>
    </div>
  )
}

export { LeaveManage }
export default LeaveManage

