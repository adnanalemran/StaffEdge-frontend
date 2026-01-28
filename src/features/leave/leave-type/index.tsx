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
import { useColumns, LeaveBalance } from './components/columns'
import { LeaveBalanceDialog } from './components/leave-balance-dialog'
import { DeleteDialog } from './components/delete-dialog'

const LeaveBalancePage = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedLeaveBalance, setSelectedLeaveBalance] = useState<LeaveBalance | null>(null)
  const [deleteLeaveBalanceId, setDeleteLeaveBalanceId] = useState<number | null>(null)
  const [deleteLeaveBalanceName, setDeleteLeaveBalanceName] = useState<string>('')

  const { data: leaveBalances = [], isLoading } = useQuery({
    queryKey: ['LeaveBalance'],
    queryFn: async () => {
      const res = await http.get('/LeaveBalance')
      // Map the API response to match our LeaveBalance type
      return res?.data?.map((leaveBalance: any) => ({
        id: leaveBalance.id,
        userId: leaveBalance.userId,
        userName: leaveBalance.userName || leaveBalance.UserName || '-',
        name: leaveBalance.name,
        description: leaveBalance.description,
        totalDays: leaveBalance.totalDays || leaveBalance.TotalDays || 0,
        usedDays: leaveBalance.usedDays || leaveBalance.UsedDays || 0,
        availableDay: leaveBalance.availableDay || leaveBalance.AvailableDay || 0,
      })) || []
    },
  })

  const handleAdd = () => {
    setSelectedLeaveBalance(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (leaveBalance: LeaveBalance) => {
    setSelectedLeaveBalance(leaveBalance)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    const leaveBalance = leaveBalances.find((lb: LeaveBalance) => lb.id === id)
    setDeleteLeaveBalanceId(id)
    setDeleteLeaveBalanceName(leaveBalance?.name || '')
    setIsDeleteDialogOpen(true)
  }

  const columns = useColumns(handleEdit, handleDelete)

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
            <h2 className='text-2xl font-bold tracking-tight'>Leave Balance Management</h2>
            <p className='text-muted-foreground'>
              Manage leave balances here. Add, edit, or delete leave balances like Casual Leave, Sick Leave, etc.
            </p>
          </div>
          <Button className='space-x-1' onClick={handleAdd}>
            <span>Add Leave Balance</span> <Plus size={18} />
          </Button>
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>Loading leave balances...</p>
            </div>
          </div>
        ) : (
          <DataTable columns={columns} data={leaveBalances} />
        )}

        <LeaveBalanceDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          leaveBalance={selectedLeaveBalance}
        />

        <DeleteDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          leaveBalanceId={deleteLeaveBalanceId}
          leaveBalanceName={deleteLeaveBalanceName}
        />
      </Main>
    </div>
  )
}

export default LeaveBalancePage


