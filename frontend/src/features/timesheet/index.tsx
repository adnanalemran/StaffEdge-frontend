import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, FileText, Clock, TrendingUp } from 'lucide-react'
import { columns } from './components/columns'
import { DataTable } from '@/components/ui/data-table'
import { TimesheetProvider, useTimesheetContext } from './context/timesheet-context'
import { TimesheetEditDialog } from './components/timesheet-edit-dialog'
import { TimesheetDeleteDialog } from './components/timesheet-delete-dialog'
import { TimesheetAddModal } from './components/timesheet-add-modal'
import { useRole } from '@/hooks/useRole'
import { usePrivateRoute } from '@/hooks/usePrivateRoute'
import { categoryDisplayMap } from './types'
import { useTimesheets } from './hooks/useTimesheets'

function TimesheetContent() {
  usePrivateRoute()
  const { isAdmin } = useRole()
  const { 
    editingTimesheet, 
    deletingTimesheet, 
    isAddModalOpen,
    setEditingTimesheet, 
    setDeletingTimesheet, 
    setIsAddModalOpen 
  } = useTimesheetContext()

  // Use TanStack Query for data fetching
  const { data: timesheets = [], isLoading, error } = useTimesheets()

  // Create category options for filtering
  const categoryOptions = Object.entries(categoryDisplayMap).map(([value, label]) => ({
    label,
    value: parseInt(value),
    icon: undefined,
  }))

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Timesheets</CardTitle>
          <CardDescription>Loading timesheet data...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error</CardTitle>
          <CardDescription>Failed to load timesheet data. Please try again.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <>
      <div className='mb-6 flex flex-wrap items-center justify-between space-y-2'>
        <div>
          <h2 className='text-3xl font-bold tracking-tight'>Timesheet Management</h2>
          <p className='text-muted-foreground'>
            {isAdmin ? 'Manage all employee timesheets and track productivity' : 'Track your daily work hours and tasks efficiently'}
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Timesheet
        </Button>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{timesheets.length}</div>
            <p className="text-xs text-muted-foreground">
              Timesheet records
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {timesheets.reduce((sum, ts) => sum + ts.workingHours, 0)}h
            </div>
            <p className="text-xs text-muted-foreground">
              Hours logged
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {timesheets
                .filter(ts => {
                  const date = new Date(ts.date)
                  const now = new Date()
                  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                })
                .reduce((sum, ts) => sum + ts.workingHours, 0)}h
            </div>
            <p className="text-xs text-muted-foreground">
              Current month hours
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Timesheets
            </CardTitle>
            <CardDescription>
              {isAdmin ? 'All employee timesheets' : 'Your daily work records'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable 
              columns={columns} 
              data={timesheets}
              searchKey="task"
              searchPlaceholder="Filter timesheets..."
              filterOptions={[
                {
                  column: 'category',
                  title: 'Category',
                  options: categoryOptions
                }
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <TimesheetAddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <TimesheetEditDialog
        timesheet={editingTimesheet}
        isOpen={!!editingTimesheet}
        onClose={() => setEditingTimesheet(null)}
      />
      
      <TimesheetDeleteDialog
        timesheet={deletingTimesheet}
        isOpen={!!deletingTimesheet}
        onClose={() => setDeletingTimesheet(null)}
      />
    </>
  )
}

export default function TimesheetPage() {
  return (
    <TimesheetProvider>
      <TimesheetContent />
    </TimesheetProvider>
  )
} 