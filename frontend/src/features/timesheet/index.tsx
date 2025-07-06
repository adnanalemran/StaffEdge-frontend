import { useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { TimesheetForm } from './components/timesheet-form'
import { TimesheetList } from './components/timesheet-list'
import { useRole } from '@/hooks/useRole'
import { usePrivateRoute } from '@/hooks/usePrivateRoute'

export default function TimesheetPage() {
  usePrivateRoute()
  const [showForm, setShowForm] = useState(false)
  const { isAdmin } = useRole()

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Timesheet</h2>
            <p className='text-muted-foreground'>
              {isAdmin ? 'Manage all employee timesheets' : 'Track your daily work hours and tasks'}
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Timesheet
          </Button>
        </div>
        
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
          {showForm && (
            <div className="mb-6">
              <TimesheetForm onClose={() => setShowForm(false)} />
            </div>
          )}
          <TimesheetList />
        </div>
      </Main>
    </>
  )
} 