import { useState } from 'react'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DataTable } from '@/components/reused/table/data-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { useColumns, LeaveType } from './components/columns'
import { LeaveTypeDialog } from './components/leave-type-dialog'
import { DeleteDialog } from './components/delete-dialog'

const LeaveTypePage = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null)
  const [deleteLeaveTypeId, setDeleteLeaveTypeId] = useState<number | null>(null)
  const [deleteLeaveTypeName, setDeleteLeaveTypeName] = useState<string>('')

  const { data: leaveTypes = [], isLoading } = useQuery({
    queryKey: ['LeaveType'],
    queryFn: async () => {
      const res = await http.get('/LeaveType')
      return res?.data || []
    },
  })

  const handleAdd = () => {
    setSelectedLeaveType(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (leaveType: LeaveType) => {
    setSelectedLeaveType(leaveType)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    const leaveType = leaveTypes.find((lt: LeaveType) => lt.id === id)
    setDeleteLeaveTypeId(id)
    setDeleteLeaveTypeName(leaveType?.name || '')
    setIsDeleteDialogOpen(true)
  }

  const columns = useColumns(handleEdit, handleDelete)

  return (
    <div>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Leave Type List</h2>
            <p className='text-muted-foreground'>
              Manage leave types here. Add, edit, or delete leave types like Casual Leave, Sick Leave, etc.
            </p>
          </div>
          <Button className='space-x-1' onClick={handleAdd}>
            <span>Add Leave Type</span> <Plus size={18} />
          </Button>
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>Loading leave types...</p>
            </div>
          </div>
        ) : (
          <DataTable columns={columns} data={leaveTypes} />
        )}

        <LeaveTypeDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          leaveType={selectedLeaveType}
        />

        <DeleteDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          leaveTypeId={deleteLeaveTypeId}
          leaveTypeName={deleteLeaveTypeName}
        />
      </Main>
    </div>
  )
}

export default LeaveTypePage


